Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
projectRoot = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
batPath = projectRoot & "\scripts\start-deckflow.bat"

' 0 = hidden window, False = do not wait
shell.CurrentDirectory = projectRoot
shell.Run Chr(34) & batPath & Chr(34), 0, False
