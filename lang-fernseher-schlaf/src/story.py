"""Skript "Warum du mit laufendem Fernseher schlaefst" – Einstellungen (shots) mit Sprecherzeilen.

Jede Einstellung: id, kind (Funktion in scene.js), optional label (Pille oben) und lines.
"""
VOICE = "de-DE-FlorianMultilingualNeural"
RATE = "+4%"
PITCH = "-2Hz"

SHOTS = [
    # ---------------- Hook ----------------
    dict(id="s01", kind="bett_tv", lines=[
        "Menschen, die mit laufendem Fernseher schlafen, schauen eigentlich gar nichts."]),
    dict(id="s02", kind="bett_nah", lines=[
        "Frag sie am nächsten Morgen, was zehn Minuten nach dem Augenschließen lief.",
        "Sie wissen es nicht.",
        "Es ging nie um die Sendung. Es ging um den Ton. Und um das Licht."]),
    dict(id="s03", kind="labor", label="DAS EXPERIMENT", lines=[
        "Um zu verstehen, warum, hilft ein Experiment.",
        "Forscher setzten Menschen allein in einen leeren Raum. Fünfzehn Minuten lang. Kein Handy, kein Buch, nichts.",
        "Nur ein Knopf. Wer ihn drückt, bekommt einen leichten Stromschlag."]),
    dict(id="s04", kind="labor_schock", label="DAS EXPERIMENT", lines=[
        "Vorher hatten alle gesagt: Sie würden Geld zahlen, um diesen Schlag nie wieder zu spüren.",
        "Trotzdem drückten zwei von drei Männern den Knopf."]),
    dict(id="s05", kind="labor_190", label="DAS EXPERIMENT", lines=[
        "Einer drückte ihn 190 Mal."]),
    dict(id="s06", kind="labor_gedanken", label="DAS EXPERIMENT", lines=[
        "Lieber Schmerz, als allein mit den eigenen Gedanken zu sein."]),
    dict(id="s07", kind="teaser", lines=[
        "Genau das passiert jede Nacht in deinem Schlafzimmer. Und es gibt vier Gründe dafür.",
        "Einen hebe ich mir bis zum Schluss auf. Und am Ende kommt eine Zahl, die zeigt, was der Bildschirm mit deinem Körper macht."]),

    # ---------------- Grund 1 ----------------
    dict(id="s08", kind="titel", titel=("GRUND 1", "Die Stille"), lines=[
        "Grund eins: die Stille."]),
    dict(id="s09", kind="tag", label="GRUND 1 · DIE STILLE", lines=[
        "Dein Kopf schweift in fast 47 Prozent deiner wachen Zeit ab. Fast den halben Tag bist du gar nicht dort, wo du gerade bist.",
        "Und Studien zeigen: Das macht unglücklicher.",
        "Tagsüber holt dich die Welt ständig zurück. Ein Anruf. Eine Nachricht. Jemand ruft deinen Namen."]),
    dict(id="s10", kind="nacht_wach", label="GRUND 1 · DIE STILLE", lines=[
        "Nachts holt dich niemand zurück.",
        "Dann startet das Gedankenkarussell. Es ist 1 Uhr 14, und dein Kopf fragt dich, ob du dein Leben verschwendest."]),
    dict(id="s11", kind="gelaender", label="GRUND 1 · DIE STILLE", lines=[
        "Der Fernseher stoppt dieses Denken nicht. Aber er gibt deiner Aufmerksamkeit etwas, woran sie sich festhalten kann.",
        "Wie ein Geländer im Dunkeln."]),

    # ---------------- Grund 2 ----------------
    dict(id="s12", kind="titel", titel=("GRUND 2", "Der Nachtwächter"), lines=[
        "Grund zwei: der Nachtwächter."]),
    dict(id="s13", kind="waechter", label="GRUND 2 · DER NACHTWÄCHTER", lines=[
        "In der ersten Nacht an einem fremden Ort schläft dein Gehirn nur halb. Eine Hälfte bleibt wacher als die andere. Wie ein Wächter, der aufpasst."]),
    dict(id="s14", kind="geraeusch", label="GRUND 2 · DER NACHTWÄCHTER", lines=[
        "Und was dich weckt, ist nicht die Lautstärke. Es ist die Veränderung.",
        "Ein einzelnes Knacken in völliger Stille, und du bist wach.",
        "Ein gleichmäßiges Hintergrundgeräusch glättet das. Das Knacken geht einfach unter."]),
    dict(id="s15", kind="kind", label="GRUND 2 · DER NACHTWÄCHTER", lines=[
        "Dazu kommt: Wer in einem lauten Zuhause aufgewachsen ist, kennt Stille oft nur als Warnsignal.",
        "Wenn es still wurde, stimmte etwas nicht."]),

    # ---------------- Grund 3 ----------------
    dict(id="s16", kind="titel", titel=("GRUND 3", "Nicht allein sein"), lines=[
        "Grund drei: nicht allein sein."]),
    dict(id="s17", kind="lagerfeuer", label="GRUND 3 · NICHT ALLEIN SEIN", lines=[
        "Menschen haben fast ihre ganze Geschichte lang in Gruppen geschlafen. Einer war immer wach. Irgendwo hat immer jemand geatmet, gehustet, geredet."]),
    dict(id="s18", kind="stimmen", label="GRUND 3 · NICHT ALLEIN SEIN", lines=[
        "Bekannte Stimmen aus dem Fernseher sagen deinem Gehirn genau das: Es sind Menschen da.",
        "Psychologen nennen das eine parasoziale Beziehung. Du kennst sie. Sie kennen dich nicht. Aber es fühlt sich an wie Gesellschaft."]),
    dict(id="s19", kind="startdatum", label="GRUND 3 · NICHT ALLEIN SEIN", lines=[
        "Diese Gewohnheit hat oft ein Startdatum. Die erste eigene Wohnung. Eine Trennung. Ein Todesfall.",
        "Der Abend, an dem es zum ersten Mal zu still war."]),
    dict(id="s20", kind="serie", label="GRUND 3 · NICHT ALLEIN SEIN", lines=[
        "Und es läuft fast immer dieselbe alte Serie. Du kennst jede Folge, jeden Witz. Nichts kann dich überraschen.",
        "Genau deshalb beruhigt sie. Eine Gute-Nacht-Geschichte mit Lachkonserve."]),

    # ---------------- Grund 4 ----------------
    dict(id="s21", kind="titel", titel=("GRUND 4", "Kontrolle"), lines=[
        "Und jetzt der Grund, den ich mir aufgehoben habe: Kontrolle."]),
    dict(id="s22", kind="faeden", label="GRUND 4 · KONTROLLE", lines=[
        "Einschlafen heißt loslassen. Du musst aufhören, aufzupassen.",
        "Menschen, die tagsüber alles im Griff haben, fällt genau das schwer."]),
    dict(id="s23", kind="loslassen", label="GRUND 4 · KONTROLLE", lines=[
        "Mit dem Fernseher musst du nie entscheiden, jetzt einzuschlafen. Du schaust nur noch kurz. Und irgendwann passiert es einfach nebenbei."]),
    dict(id="s24", kind="revenge", label="GRUND 4 · KONTROLLE", lines=[
        "Dazu kommt etwas mit einem langen Namen: Revenge Bedtime Procrastination.",
        "Der Tag hat allen anderen gehört. Also bleibst du wach und holst dir ein Stück eigene Zeit zurück. Auch wenn du es morgen bezahlst."]),

    # ---------------- Kehrseite ----------------
    dict(id="s25", kind="titel", titel=("DIE KEHRSEITE", "Was das Licht mit dir macht"), lines=[
        "Jetzt die Kehrseite. Und die versprochene Zahl."]),
    dict(id="s26", kind="melatonin", label="DIE KEHRSEITE", lines=[
        "Schon gedämpftes Raumlicht kann dein Melatonin um mehr als die Hälfte drücken. Das ist das Hormon, das deinem Körper sagt: Es ist Nacht."]),
    dict(id="s27", kind="waage", label="DIE KEHRSEITE", lines=[
        "In einer Studie mit über vierzigtausend Frauen nahmen die, die mit Fernseher oder Licht schliefen, mit 17 Prozent höherer Wahrscheinlichkeit fünf Kilo oder mehr zu. In nur fünf Jahren.",
        "Wichtig: Das ist ein Zusammenhang. Kein Beweis für eine Ursache."]),
    dict(id="s28", kind="puls", label="DIE KEHRSEITE", lines=[
        "Aber ein Experiment zeigt die Richtung. Eine einzige Nacht mit Licht: Der Puls ist höher, und am nächsten Morgen verarbeitet der Körper Zucker schlechter."]),
    dict(id="s29", kind="autoplay", label="DIE KEHRSEITE", lines=[
        "Und dann sind da noch laute Werbung und Autoplay. Jede Spitze kann dich aus dem Tiefschlaf reißen, ohne dass du es am Morgen weißt."]),

    # ---------------- Loesungen ----------------
    dict(id="s30", kind="titel", titel=("WAS HILFT", "Mach den Fernseher klüger"), lines=[
        "Du musst den Fernseher nicht verbannen. Mach ihn nur klüger."]),
    dict(id="s31", kind="loesungen", label="WAS HILFT", lines=[
        "Erstens: Stell den Sleep-Timer auf 30 bis 45 Minuten.",
        "Zweitens: Lass nur den Ton laufen und dreh das Bild weg.",
        "Drittens: Nimm eine Serie, die du schon kennst. Keine neue.",
        "Viertens: Probier einen Ventilator oder Regengeräusche. Gleichmäßig, ohne Spitzen."]),
    dict(id="s32", kind="todo", label="WAS HILFT", lines=[
        "Und ein letzter Trick: Schreib vor dem Schlafen auf, was du morgen erledigen musst. In einer Studie schliefen Menschen damit im Schnitt etwa neun Minuten schneller ein.",
        "Was auf dem Papier steht, muss dein Kopf nicht mehr festhalten."]),

    # ---------------- Schluss ----------------
    dict(id="s33", kind="haus", lines=[
        "Es geht fast nie um den Fernseher.",
        "Es geht um Stille, um Sicherheit, um Nähe und ums Loslassen.",
        "Das Licht an der Wand um zwei Uhr nachts ist eins der ehrlichsten Dinge an dir."]),
    dict(id="s34", kind="cta", lines=[
        "Welche Serie läuft bei dir? Schreib sie in die Kommentare."]),
]
