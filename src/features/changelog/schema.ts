export type ChangelogSection = {
  /** English section title. Styles and the category filter key on it, so it stays English in every language. */
  title: string;
  /** Translated section title shown to the reader, when the release was localized (`localizeReleases`, #112). */
  label?: string;
  items: string[];
};

export type ChangelogRelease = {
  version: string;
  /** Empty when the heading carries no date (the `Patch Notes vX.Y.Z` format). */
  date: string;
  sections: ChangelogSection[];
  /**
   * Language the items are written in, set only by `localizeReleases` on a non-English page: the reader's language
   * when a matching translation exists, `en` otherwise. The Changelog page puts it on the release's `lang` attribute
   * so screen readers pronounce untranslated English notes correctly.
   */
  language?: string;
};
