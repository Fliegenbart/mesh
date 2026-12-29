# Run from prototypes/ after the woche browser test on macOS.
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent.parent)
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib.pagesizes import A4
from PIL import Image
for k,f in [('a','Arial'),('b','Arial Bold'),('g','Georgia')]:
 fm.registerFont(TTFont(k,'/System/Library/Fonts/Supplemental/'+f+'.ttf'))
C=canvas.Canvas('Mesh-Produktkonzept.pdf',pagesize=A4)
C.setTitle('Mesh | Was könnte zwischen uns entstehen?')
C.setAuthor('Mesh · Produktentwurf für den Pilotkreis')
W,H=A4; M=40; L=W-2*M
ink='#103C36';green='#076552';vio='#5c43af';mut='#46605b';mint='#E1F4E9';lav='#EEEBFF';peach='#FFEADB';line='#d5e1dc'
def box(x,y,w,h,fill,r=12):
 C.setFillColor(HexColor(fill));C.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def txt(x,y,s,font='a',size=11,color=ink,right=False):
 C.setFillColor(HexColor(color));C.setFont(font,size)
 (C.drawRightString if right else C.drawString)(x,H-y,s)
def para(x,y,t,w=L,sz=11.6,lh=16.5,font='a',col=ink):
 for st in t.split('\n'):
  for l in simpleSplit(st,font,sz,w):
   txt(x,y,l,font,sz,col);y+=lh
 return y
def rule(y):
 C.setStrokeColor(HexColor(line));C.setLineWidth(.7);C.line(M,H-y,W-M,H-y)
def logo(x,y):
 C.saveState();C.translate(x,H-y);C.setLineCap(1);C.setLineWidth(2.3)
 for i,color in enumerate([green,'#148971',vio]):
  C.setStrokeColor(HexColor(color));p=C.beginPath();p.moveTo(0,7-i*3);p.curveTo(5,25-i*3,9,25-i*3,14,13-i*3);p.curveTo(19,1-i*3,22,1-i*3,27,19-i*3);C.drawPath(p)
 C.restoreState();txt(x+34,y-1,'mesh','b',24)
def start(n,tag):
 logo(M,48);txt(W-M,44,tag,'b',10,mut,True);rule(64);rule(792);txt(M,812,'Mesh   /   Produktkonzept für den Pilotkreis     •     Entwurf 01','a',9,mut);txt(W-M,812,str(n)+'  /  5','b',9,mut,True)
def title(t,sub):
 y=para(M,109,t,L,30.5,35,'b');return para(M,y-4,sub,L,13,18,'a',mut)
def item(y,a,b,x=M,w=L):
 txt(x,y,a,'b',13.5,green);return para(x,y+21,b,w,11.6,16.3,'a')+16
def note(y,h,a,b,c=mint):
 box(M,y,L,h,c);txt(M+18,y+25,a,'b',12.1,ink);e=para(M+18,y+46,b,L-36,11.5,16);print(a,round(y+h-e+5))
def end(y):
 print('last',y);C.showPage()
start(1,'Die Produktidee')
txt(M,119,'Was könnte zwischen','g',42);txt(M,168,'uns entstehen?','g',42)
para(M,210,'Ein soziales Netzwerk für Menschen, die eine Frage, Erfahrung oder Idee teilen wollen. Oft genügt eine Viertelstunde, um jemandem weiterzuhelfen.',L-10,15,21,'a',mut)
im=Image.open('qa/screenshots/start1366.png')
im=im.crop((110,269,1257,861))
im.save('qa/screenshots/detail.png');C.drawImage('qa/screenshots/detail.png',M,H-267-L*im.height/im.width,width=L,height=L*im.height/im.width)
txt(M,551,'Die Startseite der lokalen Vorschau. Alle Personen und Ergebnisse sind beispielhaft.','a',9.4,mut)
y=item(590,'Der Anlass zum Öffnen','Ich hänge an einer konkreten Frage und kenne niemanden, der sie aus eigener Erfahrung beantworten kann. Oder ich habe eine Idee, für die mir selbst die Zeit fehlt.')
y=item(y+2,'Der Grund zum Wiederkommen','Jemand hat meinen Rat ausprobiert und erzählt mir, was passiert ist. Beim nächsten Problem weiß ich, wen ich fragen kann. Aus einzelnen Antworten wächst ein Kreis von Menschen, mit denen ich schon etwas erlebt habe.')
end(y)
start(2,'Der erste Besuch')
y=title('Eine gute Frage reicht.','Mesh startet in einer bestehenden Gemeinschaft. Menschen kennen den Gastgeber, aber längst nicht alle Erfahrungen der anderen.')
y=item(y+22,'In drei Minuten zum ersten Beitrag','Ich erzähle, was mich beschäftigt, beschreibe eine Erfahrung, die ich anbieten kann, und wähle, wie viel Zeit ich diese Woche habe. Auch „Ich möchte erst einmal nur fragen“ ist eine vollständige Antwort.')
box(M,y,L,156,mint);txt(M+18,y+24,'Beispiel aus einer Agentur','b',11,green)
para(M+18,y+52,'„Ich habe fünf Prototypen gebaut. Keiner kommt an echte Nutzer. Was mache ich falsch?“',L-36,17.2,21,'g')
para(M+18,y+106,'Mesh schlägt eine konkrete Bitte vor. „Wer hat schon einmal eine neue Software in einem kleinen Betrieb eingeführt und würde mit mir 15 Minuten lang die erste Einladung an die Mitarbeitenden prüfen?“',L-36,11.5,15)
y+=189
y=item(y,'Ich entscheide, wer das sieht','Der Entwurf ist privat. Ich kann ihn gezielt einer Person zeigen oder im Kreis teilen. Bei einer Idee wähle ich, ob ich nur Feedback, eine gemeinsame Umsetzung oder eine Übergabe möchte. Urheberschaft und Vergütung klären wir vor der Weiterarbeit.')
y=item(y,'Ein begründeter Vorschlag','Mesh sucht nach einer Erfahrung, die meine Frage ergänzt, und nach Neugier in der Gegenrichtung. Eine Betriebsleiterin könnte die Einladung prüfen, weil sie selbst gerade überlegt, wie ihr Team Werkzeuge testet. Beide sehen den Grund und entscheiden frei.')
y=item(y,'Wenn heute niemand passt','Ich nehme meine formulierte Frage mit und kann sie als Link an eine Person außerhalb des Kreises schicken. Sie darf ohne Konto antworten. Ohne Freigabe bleibt der Entwurf privat. Nach einer Woche entscheide ich, ob die Frage offen bleibt.')
end(y)
start(3,'Die Wiederkehr')
y=title('Was daraus wurde','Die wichtigste Nachricht kommt oft erst, wenn das Gespräch längst vorbei ist. Die folgende Geschichte ist ein Beispiel für den geplanten Ablauf.')
stages=[('Montag','Eine persönliche Bitte','Katharina begleitet Angehörige. Sie fragt Simon, ob er mit ihr einen Musterbrief verständlicher machen kann. Er sieht vor der Zusage, dass sie nur 15 Minuten braucht.'),('Mittwoch','Ein kleiner gemeinsamer Versuch','Im Gespräch fällt ihnen auf, dass sie den ganzen Brief umschreiben wollten, obwohl zwei Zeilen reichen könnten. Sie testen, ob Handlung und Frist auf Anhieb erkennbar sind.'),('Woche 2','Eine Rückfrage an Katharina','Mesh fragt einmal privat nach. Hat sich etwas verändert? Sie kann in einem Satz antworten, später erinnern lassen oder abschließen. Auch ein verworfener Versuch zählt.'),('Woche 3','Eine Nachricht an Simon','Katharina berichtet, was Leser übersehen haben. Simon kann nachfragen, die Geschichte für sich festhalten oder aufhören. Eine neue Zusage ergibt sich nur, wenn beide wollen.')]
y+=28
for j,(d,a,t) in enumerate(stages):
 if j!=len(stages)-1:
  C.setStrokeColor(HexColor('#b9ccc6'));C.setLineWidth(1.2);C.line(M+84,H-y+4,M+84,H-y-89)
 C.setFillColor(HexColor([green,green,vio,vio][j]));C.circle(M+84,H-y+4,4.7,fill=1,stroke=0);txt(M,y,d,'b',11.2,mut)
 txt(M+104,y,a,'b',13.2);para(M+104,y+20,t,L-104,11.3,15.2);y+=93
y=item(y,'Drei Gründe für den nächsten Besuch','Wenn ich feststecke, stelle ich meine nächste Frage. Wenn ich Zeit habe, schaue ich, wem ich helfen kann. Und wenn sich jemand zurückmeldet, erfahre ich, welche Folgen mein Beitrag hatte.')
note(669,100,'Wenn nichts passiert, bleibt Mesh still.','Ein optionaler Wochenbrief bündelt echte Neuigkeiten und höchstens eine passende Anfrage. Eine Pause stoppt neue Vorschläge. Eine unbeantwortete Bitte geht nach Rücksprache an den Gastgeber. Niemand muss sich öffentlich rechtfertigen.',lav)
end(y)
start(4,'Die Rolle des Menschen')
y=title('Was ein Profil erzählen sollte','Wenn eine Tätigkeit leichter automatisierbar wird, können das Einkommen, die Freude am Handwerk und das Gefühl, gebraucht zu werden, ganz unterschiedlich darauf reagieren.')
box(M,y+10,L,146,lav);y+=10
txt(M+18,y+24,'Ruth, früher Schlussredakteurin · fiktives Beispiel','b',11.3,vio)
para(M+18,y+53,'„Früher wurde ich fürs Korrigieren bezahlt. Am meisten fehlt mir heute, mit jungen Autoren um einen Satz zu ringen.“',L-36,16.8,20.8,'g')
para(M+18,y+110,'Ruth könnte einen Text prüfen. Vielleicht möchte sie viel lieber mit zwei jungen Autoren einen Abend lang darüber sprechen, wann sie einer Quelle glauben.',L-36,11.3,15)
y+=180
y=item(y,'Für dich','Eine persönliche Bitte, die zu deiner Zeit passt, und Rückmeldungen zu früheren Begegnungen. Auch wer sich beruflich neu orientiert, darf hier neugierig sein, ohne schon wieder etwas anbieten zu müssen.')
y=item(y,'Im Kreis','Menschen fragen, bieten Erfahrung an, laden zum Mitmachen ein oder geben eine Idee weiter. Über „Das erinnert mich an …“ kann jemand mit Zustimmung beider Seiten eine dritte Person vorstellen. So wächst der Kreis entlang konkreter Anliegen.')
y=item(y,'Meine Beiträge','Hier bleibt die gemeinsame Geschichte auffindbar. Was war die Frage? Welchen Anteil hatte ich? Was wurde daraus? Beide können eine kurze Fassung freigeben. Private Notizen, Absagen und unfertige Versuche bleiben geschützt.')
note(652,117,'Was die KI darf','Sie hilft beim Formulieren, schlägt aus freigegebenen Angaben Begegnungen vor und erklärt ihre Auswahl. Sie schreibt niemanden eigenmächtig an. Es gibt keine öffentliche Rangliste und keine Bewertung, wie ersetzbar jemand ist. Mitglieder können Vorschläge ablehnen, Kontakte blockieren und Vorfälle melden.')
end(y)
start(5,'Der erste Test')
y=title('Sechs Wochen im Pilotkreis','Die offene Frage ist, ob Menschen nach der ersten Begegnung freiwillig ein zweites Mal aktiv werden. Das lässt sich mit einer kleinen Runde prüfen.')
y=item(y+22,'Vor dem Start','Zwei Gastgeber laden 40 Menschen aus verschiedenen Berufen und Lebensphasen ein. Sie sammeln vorab zwölf konkrete Anliegen und fragen auch außerhalb der üblichen Gründerkreise nach. Niemand muss eine Geschäftsidee mitbringen.')
y=item(y,'Woche 1 und 2 · Persönlich vorstellen','Die Gastgeber nutzen die Gesprächsanlässe von Mesh und die Erfahrungen aus den Mesh-Profilen. Jede Person erhält höchstens eine passende Einladung pro Woche. Die Gastgeber prüfen die Vorschläge und achten darauf, wer leer ausgeht.')
y=item(y,'Woche 3 bis 6 · Weniger moderieren','Nach dem ersten Austausch fragt Mesh einmal nach dem Ergebnis. Persönliche Anstöße durch die Gastgeber werden separat erfasst. In den letzten zwei Wochen entstehen neue Kontakte aus den Fragen der Mitglieder selbst.')
note(423,156,'Vorab festlegen, woran wir weiterbauen würden','Mindestens 20 der 40 Eingeladenen bestätigen bis Ende der zweiten Woche einen ersten Austausch. Mindestens 40 % dieser Gruppe beginnen innerhalb von 28 Tagen aus eigenem Antrieb einen weiteren Austausch oder stellen eine neue Frage. Bei mindestens der Hälfte der ersten Begegnungen erfährt die andere Seite, was daraus wurde. Das sind Testziele. Es liegen noch keine Nutzungsdaten vor.',peach)
y=item(612,'Wenn die Wiederkehr ausbleibt','Fünf Rückkehrer und fünf Aussteiger erzählen, was nach dem ersten Kontakt geschah. Wenn alle über private Messenger weitermachen und Mesh nur zur Vorstellung brauchen, wäre ein Werkzeug für Gastgeber die ehrlichere Produktform.')
y=item(y,'Wer würde dafür zahlen?','Mitglieder starten kostenlos. Als Geschäftshypothese bezahlen Gemeinschaften für moderierte Kreise und weniger organisatorischen Aufwand. Vor einem Ausbau sollte ein zweiter Gastgeber eine eigene Runde zu einem konkreten Preis buchen.')
end(y)
C.save()
