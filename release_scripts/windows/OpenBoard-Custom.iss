; Installer for the custom OpenBoard build, created by .github/workflows/windows-build.yml
; It installs next to an official OpenBoard (own AppId and folder) instead of replacing it.

#define ProjectRoot GetEnv('PROJECT_ROOT')
#define ThirdParty GetEnv('THIRD_PARTY_ROOT')
#define AppVer GetEnv('APP_VERSION')

[Setup]
AppId={{FB94A510-35E0-4BD4-A1A6-2596E2FB0BA9}
AppName=OpenBoard Custom
AppVersion={#AppVer}
AppVerName=OpenBoard Custom {#AppVer}
UninstallDisplayName=OpenBoard Custom
AppPublisher=OpenBoard (custom build)
DefaultDirName={autopf}\OpenBoard Custom
DefaultGroupName=OpenBoard Custom
DisableProgramGroupPage=yes
OutputDir={#ProjectRoot}\install
OutputBaseFilename=OpenBoard-Custom-Setup-{#AppVer}
SetupIconFile={#ProjectRoot}\resources\win\OpenBoard.ico
UninstallDisplayIcon={app}\OpenBoard.exe
Compression=lzma2
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[InstallDelete]
; remove files of the previous version so that nothing stale remains
Type: filesandordirs; Name: "{app}\*"

[Files]
Source: "{#ThirdParty}\microsoft\vcredist_2015_2022.x64.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall
Source: "{#ProjectRoot}\build\win32\release\product\*"; Excludes: "*.pdb,*.ilk,*.exp,*.lib,*.obj"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\OpenBoard Custom"; Filename: "{app}\OpenBoard.exe"
Name: "{group}\{cm:UninstallProgram,OpenBoard Custom}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\OpenBoard Custom"; Filename: "{app}\OpenBoard.exe"; Tasks: desktopicon

[Registry]
Root: HKCR; Subkey: ".ubz"; ValueType: string; ValueName: ""; ValueData: "OpenBoardFile"; Flags: uninsdeletevalue
Root: HKCR; Subkey: "OpenBoardFile"; ValueType: string; ValueName: ""; ValueData: "OpenBoard document"; Flags: uninsdeletekey
Root: HKCR; Subkey: "OpenBoardFile\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\OpenBoard.exe,1"
Root: HKCR; Subkey: "OpenBoardFile\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\OpenBoard.exe"" ""%1"""

[Run]
Filename: "{tmp}\vcredist_2015_2022.x64.exe"; Parameters: "/install /quiet /norestart"; StatusMsg: "Installing Microsoft Visual C++ runtime..."
Filename: "{app}\OpenBoard.exe"; Description: "{cm:LaunchProgram,OpenBoard Custom}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"
