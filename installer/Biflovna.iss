; Instalátor Biflovny pro Windows (Inno Setup 6.7). Jen pro přihlášeného uživatele, bez správce.
; ISCC /DAppVersion=2.0.0 Biflovna.iss     (zkouška vedle skutečné instalace: /DZkouska=1, výstup do _pomocne/pc)
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#define Root ".."
#ifdef Zkouska
  #define AppName "Biflovna zkouska"
  #define Guid "{{6B7E2C1A-4F3D-4C8E-9B1A-B1F10A7A0000}"
  #define Out Root + "\_pomocne\pc"
#else
  #define AppName "Biflovna"
  #define Guid "{{6B7E2C1A-4F3D-4C8E-9B1A-B1F10A7A2026}"
  #define Out Root + "\Instalace\PC"
#endif

[Setup]
AppId={#Guid}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher=Biflovna
VersionInfoVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\{#AppName}
PrivilegesRequired=lowest
DisableWelcomePage=no
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=yes
WizardStyle=modern dark hidebevels
WizardBackColor=#090e1d
SetupIconFile={#Root}\build\icons\icon.ico
WizardImageBackColor=#090e1d
WizardSmallImageBackColor=#090e1d
WizardImageFile={#Root}\build\icons\wizard-164.bmp,{#Root}\build\icons\wizard-328.bmp
WizardSmallImageFile={#Root}\build\icons\wizsmall-55.bmp,{#Root}\build\icons\wizsmall-110.bmp
UninstallDisplayIcon={app}\Biflovna.exe
UninstallDisplayName={#AppName}
OutputDir={#Out}
OutputBaseFilename=Biflovna-Setup
Compression=lzma2/ultra64
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
; na zavření běžící appky čeká PrepareToInstall, cizích programů si instalátor nevšímá
CloseApplications=no
RestartApplications=no

[Languages]
Name: "cs"; MessagesFile: "compiler:Languages\Czech.isl"

[Messages]
cs.SetupWindowTitle=Instalace: %1
cs.WelcomeLabel1=Biflovna
cs.WelcomeLabel2=Testy a zápisky ke zkouškám. Funguje i bez internetu.%n%nInstalace trvá pár vteřin a nepotřebuje správce počítače.
cs.ClickNext=
cs.WizardSelectTasks=Zástupce
cs.SelectTasksDesc=V nabídce Start bude Biflovna vždycky.
cs.SelectTasksLabel2=
cs.WizardInstalling=Instaluji
cs.InstallingLabel=
cs.FinishedHeadingLabel=Hotovo
cs.FinishedLabelNoIcons=Biflovna je nainstalovaná.
cs.FinishedLabel=Biflovna je nainstalovaná. Najdeš ji v nabídce Start.
cs.ClickFinish=

[Tasks]
Name: "desktopicon"; Description: "Dát zástupce i na plochu"

[InstallDelete]
; verze 1.x měla vedle exe složku s Pythonem a data jinde
Type: filesandordirs; Name: "{app}\_internal"
#ifndef Zkouska
Type: filesandordirs; Name: "{userappdata}\Biflovna"
#endif

[UninstallDelete]
Type: dirifempty; Name: "{app}"

[Files]
Source: "{#Root}\build\cargo\release\Biflovna.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
; hotové zástupce aktualizace nepřepisuje a smazaného na ploše znovu nevyrobí
Name: "{userprograms}\{#AppName}"; Filename: "{app}\Biflovna.exe"; Check: Missing('{userprograms}\{#AppName}.lnk')
Name: "{userdesktop}\{#AppName}"; Filename: "{app}\Biflovna.exe"; Tasks: desktopicon; Check: not WizardSilent and Missing('{userdesktop}\{#AppName}.lnk')

[Run]
Filename: "{app}\Biflovna.exe"; Description: "Spustit Biflovnu"; Flags: nowait postinstall skipifsilent
; tichá aktualizace: po „Restartovat“ se appka zase otevře, po zavření okna (/NORELAUNCH) ne
Filename: "{app}\Biflovna.exe"; Flags: nowait; Check: ShouldRelaunch

[Code]
const WM_CLOSE = 16;

function ShouldRelaunch: Boolean;
begin
  Result := WizardSilent and (Pos('/NORELAUNCH', UpperCase(GetCmdTail)) = 0);
end;

function Missing(const Name: String): Boolean;
begin
  Result := not FileExists(ExpandConstant(Name));
end;

{ běžící exe nejde otevřít pro zápis }
function Busy(const Name: String): Boolean;
var S: TFileStream;
begin
  Result := False;
  if not FileExists(Name) then Exit;
  try
    S := TFileStream.Create(Name, fmOpenReadWrite or fmShareExclusive);
    S.Free;
  except
    Result := True;
  end;
end;

{ Appka se při aktualizaci zavírá sama, jen se na ni počká. Když ji má někdo otevřenou, zavře se jako křížkem. }
function PrepareToInstall(var NeedsRestart: Boolean): String;
var I: Integer; W: HWND; Exe: String;
begin
  Result := '';
  Exe := ExpandConstant('{app}\Biflovna.exe');
  for I := 1 to 120 do begin
    if not Busy(Exe) then Exit;
    if I = 15 then begin
      W := FindWindowByClassName('Biflovna.Okno');
      if W <> 0 then PostMessage(W, WM_CLOSE, 0, 0);
    end;
    Sleep(100);
  end;
  Result := 'Biflovna je pořád otevřená. Zavři ji a zkus to znovu.';
end;

procedure CurUninstallStepChanged(Step: TUninstallStep);
begin
  if (Step = usPostUninstall) and not UninstallSilent then
    if DirExists(ExpandConstant('{localappdata}\Biflovna')) and (MsgBox('Smazat i statistiky a nastavení Biflovny?', mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES) then
      DelTree(ExpandConstant('{localappdata}\Biflovna'), True, True, True);
end;
