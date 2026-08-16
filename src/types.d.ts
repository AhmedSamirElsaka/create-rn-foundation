export type PackageManager = 'yarn' | 'npm';
export type VersionPolicy = 'latest' | 'pinned';
export type AppLanguage = 'ar' | 'en';

export type ThemeColorTokens = {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceRaised: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  onPrimary: string;
  border: string;
  inputBackground: string;
  danger: string;
  success: string;
};

export type ColorScheme = {
  light: ThemeColorTokens;
  dark: ThemeColorTokens;
  splashBackground: string;
  iconBackground: string;
};

export type CliOptions = {
  appName: string;
  directory: string;
  displayName: string;
  displayNameEn: string;
  displayNameAr: string;
  bundleId: string;
  packageManager: PackageManager;
  versionPolicy: VersionPolicy;
  primaryColor: string;
  splashBackground: string;
  iconBackground: string;
  colorScheme: ColorScheme;
  defaultLanguage: AppLanguage;
  splashImagePath: string | null;
  iconImagePath: string | null;
  roundedIosIcon: boolean;
  splashLogoRelativePath: string;
  projectPathInput: string;
  langProvided: boolean;
  colorsProvided: boolean;
  primaryColorProvided: boolean;
  splashBackgroundProvided: boolean;
  iconBackgroundProvided: boolean;
  storageId: string;
  targetDirectory: string;
  skipPods: boolean;
  skipGit: boolean;
  skipNativeBuild: boolean;
  dryRun: boolean;
  noInteractive: boolean;
  help: false;
};

export type HelpOptions = {
  help: true;
};

export type TemplateTokens = Record<string, string>;

export type ResolvedVersions = {
  policy: VersionPolicy;
  resolvedAt: string;
  reactNative: string;
  cli: string;
  dependencies: Record<string, string>;
};

export type GeneratedPackageJson = {
  name?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  packageManager?: string;
  engines?: Record<string, string>;
  foundation?: {
    generator: string;
    version: string;
    reactNative: string;
    versionPolicy: VersionPolicy;
    resolvedAt: string;
    defaultLanguage: AppLanguage;
    packageManager: PackageManager;
  };
  [key: string]: unknown;
};
