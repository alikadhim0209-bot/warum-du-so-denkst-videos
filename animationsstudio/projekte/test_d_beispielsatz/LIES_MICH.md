# Testgeschichte D – Beispielsatz aus dem Master-Auftrag 13

Kein Film. Die zwei Sätze stehen wörtlich im Master-Auftrag 13 (Abschnitt 3 A) als Beispiel dafür, was das Studio verstehen muss:
ein Auftritt hinter einem Haus hervor, eine Wahrnehmung, eine Reaktion mit Angst, eine Flucht **nach links**.

```bash
python skripte/20_steuerung.py projekte/test_d_beispielsatz        # neue Steuerung, Schritte 1–12 und 20, ohne Rendern
```

Ergebnis (Stand Auftrag 13, Arbeitspaket 1): **nicht bestanden**. Die bisherige Textanalyse versteht von zehn Inhaltswörtern fünf.
Sie liest weder „hinter dem Haus hervor“ noch „bemerkte“, „panisch“ oder „nach links“. Dass die Figur trotzdem nach links rennt,
ist Zufall: Die Analyse lässt jede Figur nach links rennen, sobald ein Monster da ist. Die neue Lückenprüfung meldet das.
Der Bericht steht in `ausgabe/kern/produktionsbericht.md`. Diese Geschichte ist der Maßstab für Arbeitspaket 2 (Textverständnis).
