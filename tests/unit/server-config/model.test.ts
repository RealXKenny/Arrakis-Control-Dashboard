import { describe, expect, it } from 'vitest';
import { buildSettings, cleanIni, parseServerConfig, parseValueLines } from '../../../src/features/server-config/model';

const schema = [
  { id: 'server_display_name', key: 'Bgd.ServerDisplayName', default: '', label: 'Server name', category: 'Identity' },
  { id: 'server_login_password', key: 'Bgd.ServerLoginPassword', default: '' },
  { id: 'port', section: 'URL', key: 'Port', default: '7777' },
  { id: 'igw_port', section: 'URL', key: 'IGWPort', default: '7888' },
  { id: 'sandworm_enabled', key: 'sandworm.dune.Enabled', default: '1' },
  { id: 'vehicle_max_per_player', key: 'Vehicle.MaxVehiclesPerPlayer', default: '10', label: 'Vehicles per player' },
  { id: 'landsraad_data', key: 'Data', default: '' },
];

describe('server config', () => {
  it('joins live values with the schema, marks changes and never keeps secrets or data blobs', () => {
    const values = parseValueLines({
      stdout: `server_display_name\tCrimson Skies\nserver_login_password\thunter2\nport\t7777\nsandworm_enabled\ttrue\nvehicle_max_per_player\t100\nlandsraad_data\t${'x'.repeat(400)}\n`,
    });
    const settings = buildSettings(schema, values);
    expect(settings.map((s) => s.id)).toEqual(['server_display_name', 'sandworm_enabled', 'vehicle_max_per_player']);
    expect(JSON.stringify(settings)).not.toContain('hunter2');
    expect(settings.find((s) => s.id === 'sandworm_enabled')).toMatchObject({
      label: 'Sandworm enabled',
      changed: false,
    });
    expect(settings.find((s) => s.id === 'vehicle_max_per_player')).toMatchObject({ value: '100', changed: true });
  });

  it('drops secret lines from the client ini files', () => {
    const ini = cleanIni({
      content: '[ConsoleVariables]\r\nVehicle.MaxVehiclesPerPlayer=100\r\nBgd.ServerLoginPassword=x\r\n',
    });
    expect(ini).toBe('[ConsoleVariables]\nVehicle.MaxVehiclesPerPlayer=100');
    expect(cleanIni({ content: '  ' })).toBeNull();
  });

  it('re-validates cached readings and drops secret rows from them', () => {
    expect(parseServerConfig({ server: null, gameplay: null, clientGame: null, clientEngine: null })).toBeUndefined();
    const cached = parseServerConfig({
      server: [
        { id: 'server_login_password', value: 'x' },
        { id: 'sandworm_enabled', value: '1', changed: false },
      ],
      gameplay: null,
      clientGame: null,
      clientEngine: null,
    });
    expect(cached?.server?.map((s) => s.id)).toEqual(['sandworm_enabled']);
  });
});
