import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import data from '../../../src/features/game-art/pictures.json' with { type: 'json' };
import {
  decreePicture,
  gameWords,
  housePicture,
  keystoneName,
  placeablePicture,
  researchPicture,
  specializationPicture,
  vehiclePicture,
} from '../../../src/features/game-art/pictures';

const file = (url: string) =>
  url.startsWith('/game-art/') ? `src/assets${url}` : `src/assets/items/${decodeURIComponent(url.slice(7))}`;

describe('game art from the Console', () => {
  it('ships a file for every picture it can name', () => {
    for (const map of Object.values(data as Record<string, Record<string, string>>)) {
      for (const url of Object.values(map)) {
        const path = url.startsWith('/') ? file(url) : `src/assets/items/${url}.png`;
        expect(existsSync(path), path).toBe(true);
      }
    }
  });

  it('looks pictures up by the keys the Console sends', () => {
    expect(vehiclePicture('Battle Tank')).toBe('/game-art/vehicles/T_UI_IconVehCHTankR_D.png');
    expect(housePicture('DA_HouseAlexin')).toBe('/game-art/houses/T_UI_IconsLandsraadFactionHouseAlexin_D.png');
    expect(housePicture('Alexin')).toBe(housePicture('DA_HouseAlexin'));
    expect(decreePicture('ExperienceRateIncrease')).toMatch(/^\/game-art\/decrees\//);
    expect(specializationPicture('Combat')).toMatch(/Path_Combat/);
    expect(placeablePicture('StorageContainer_Placeable')).toMatch(/^\/game-art\/placeables\//);
    expect(researchPicture('BLD_WaterTower_Patent')).toBe('/game-art/research/BLD_WaterTower_Patent.png');
    expect(researchPicture('constructor')).toBeNull();
    expect(vehiclePicture('toString')).toBeNull();
  });

  it('turns saved names into words', () => {
    expect(gameWords('ExperienceRateIncrease')).toBe('Experience Rate Increase');
    expect(keystoneName('Combat_CombatKeystone_SkillPoint4', 'Combat')).toBe('Skill Point 4');
    expect(keystoneName('Crafting_Keystone_Refining', 'Crafting')).toBe('Refining');
  });
});
