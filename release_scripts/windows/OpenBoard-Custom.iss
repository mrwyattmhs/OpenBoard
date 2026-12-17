; Installer of CometBoard, created by .github/workflows/windows-build.yml
; It installs next to an official OpenBoard (own AppId and folder) instead of replacing it.
; The AppId is the one of the first builds, so that new versions update them.

#define ProjectRoot GetEnv('PROJECT_ROOT')
#define ThirdParty GetEnv('THIRD_PARTY_ROOT')
; The version of CometBoard, raised by 0.1 with each release (1.1 was the build of 2026-12-17).
; APP_VERSION, the OpenBoard version and build number, stays in the details of the program.
#define CometBoardVersion "1.2"
#define AppVer GetEnv('APP_VERSION')

[Setup]
AppId={{FB94A510-35E0-4BD4-A1A6-2596E2FB0BA9}
AppName=CometBoard
AppVersion={#CometBoardVersion}
AppVerName=CometBoard {#CometBoardVersion}
VersionInfoVersion={#CometBoardVersion}
VersionInfoProductTextVersion={#CometBoardVersion} ({#AppVer})
UninstallDisplayName=CometBoard
AppPublisher=CometBoard (based on OpenBoard)
DefaultDirName={autopf}\CometBoard
DefaultGroupName=CometBoard
DisableProgramGroupPage=yes
OutputDir={#ProjectRoot}\install
OutputBaseFilename=CometBoard-Setup-{#CometBoardVersion}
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
Name: "{group}\CometBoard"; Filename: "{app}\OpenBoard.exe"
Name: "{group}\{cm:UninstallProgram,CometBoard}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\CometBoard"; Filename: "{app}\OpenBoard.exe"; Tasks: desktopicon

[Registry]
Root: HKCR; Subkey: ".ubz"; ValueType: string; ValueName: ""; ValueData: "CometBoardFile"; Flags: uninsdeletevalue
Root: HKCR; Subkey: "CometBoardFile"; ValueType: string; ValueName: ""; ValueData: "CometBoard document"; Flags: uninsdeletekey
Root: HKCR; Subkey: "CometBoardFile\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\OpenBoard.exe,1"
Root: HKCR; Subkey: "CometBoardFile\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\OpenBoard.exe"" ""%1"""

[Run]
Filename: "{tmp}\vcredist_2015_2022.x64.exe"; Parameters: "/install /quiet /norestart"; StatusMsg: "Installing Microsoft Visual C++ runtime..."
Filename: "{app}\OpenBoard.exe"; Description: "{cm:LaunchProgram,CometBoard}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"
