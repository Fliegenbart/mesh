# Mesh auf einem bestehenden Docker-Host

Das Compose-Projekt in compose.shared.yaml startet die App und den Löschdienst. Die neue Fassung setzt das externe Volume mesh-qwen-socket voraus. Das [separate Modell und die Teamfunktion](TEAMS.md) haben einen eigenen Startweg. Auf einem Server mit Webserver keine zweite Instanz über compose.yaml starten. Deren eigener Webserver würde dieselben öffentlichen Ports beanspruchen.

## Konfiguration

Die separate Datei pilot.env gehört außerhalb des Build-Kontexts, mit Zugriff nur für den Betreiber. Der laufende Dienst braucht PILOT_DOMAIN, PILOT_CONTACT, PILOT_DB (im Compose-Manifest vorgegeben), PILOT_SUBNET, PILOT_BRIDGE_IP und PILOT_PROXY_PORT. Als PILOT_BRIDGE_IP ausschließlich die geprüfte interne Docker-Adresse verwenden. Vorher mit den lokalen Routingtabellen, belegten Docker-Netzen, aktiven Diensten und Ports abgleichen. PILOT_SUBNET muss ein freies privates Netz sein. Das Hostsystem darf die Bindung nicht öffentlich weiterleiten. Nur die für den Build benötigten Dateien übertragen.

Im Verzeichnis /srv/mesh-pilot auf dem Pilotserver gelten folgende Befehle.

```sh
mesh_compose() {
  docker compose --env-file /srv/mesh-pilot/pilot.env -f /srv/mesh-pilot/current/pilot/compose.shared.yaml "$@"
}
mesh_compose config -q
mesh_compose ps
mesh_compose exec -T app python pilot.py report
```

Alle CLI-Kommandos aus README.md auf diesem Host mit mesh_compose ausführen. Für Änderungen an pilot.env gezielt den Dienst app mit mesh_compose up -d --no-build --wait app neu erstellen. Das Volume bleibt bestehen. Für einen Stopp nur mesh_compose stop app benutzen. Niemals das Datenvolume als Teil eines Releases löschen.

## Freischaltung

1. A-Eintrag der Subdomain auf beiden autoritativen Nameservern und über einen öffentlichen Resolver abgleichen. Eventuelle abweichende IPv6-Ziele klären. Keine Änderung der Hauptdomain.
2. Erreichbarkeit des HTTP-01-Webroots über die Subdomain mit einer temporären, nicht vertraulichen Prüfdatei verifizieren. Nur ein separates Zertifikat für den neuen Hostnamen per Webroot-Verfahren anfordern. Keine vorhandenen Zertifikate ersetzen.
3. Der gerenderte Serverblock liegt außerhalb des aktiven Proxys unter /srv/mesh-pilot mit Endung .conf.pending. Zertifikat und Vorgaben des gemeinsamen Webservers kontrollieren. Nur den neuen Serverblock als neue Datei im bestehenden Include-Verzeichnis installieren. Vor dem Reload die vollständige Konfiguration im laufenden Proxy prüfen. Bei Fehler nur die neu hinzugefügte Datei zurücknehmen. Kein Neustart fremder Dienste.
4. Über externes HTTPS Zertifikatskette, Startseite, anonyme Ansicht, abgewiesenen Zugriff ohne Einladung und anschließend die bestehenden Websites erneut prüfen. Erneuerung des neuen Zertifikats samt Reload-Hook kontrollieren. Für den Rückbau erst nur die Mesh-Include-Datei aus dem aktiven Verzeichnis nehmen, Gesamtprüfung und Reload ausführen, anschließend nur den Mesh-Dienst stoppen.
5. Vor den ersten Einladungen die Betriebsinformationen, Löschfrist, Kontakt, Moderationsweg und Sicherung festlegen. Geräteprobe mit eigener Testdatenbank durchführen. Die echte Datenbank bis zum Start frei von Testplätzen halten.

## Betrieb auf mesh.labpulse.de

Am 29. Dezember 2026 wurde das Release 693bdcb unter https://mesh.labpulse.de/ aktiviert. Das App-Image stammt aus 7a4bd04, der Folgestand 693bdcb ändert nur die Limits im Webserver. Der produktive Container verwendet /data/pilot.sqlite. Nur die normale Compose-Datei für den gemeinsamen Host laden. Die zusätzliche Datei check-db.yaml gehört ausschließlich zur Probe in einem leeren, temporären Dateisystem. Ihre Verwendung im laufenden Feldversuch würde die echten Daten vorübergehend aus der Anwendung ausblenden.

- Beide autoritativen Nameserver lieferten das richtige IPv4-Ziel. Die HTTP-Umleitung, Zertifikatsprüfung, HTTPS-Startseite und beide Informationsseiten wurden vom Mac aus geprüft. Die separate Zertifikatserneuerung war im Probelauf erfolgreich. Der reguläre Erneuerungstimer ist aktiv.
- Anfänglich verbrauchten Aufrufe von Seitendateien das API-Limit. Der aktive Block trennt beide Budgets. Nach dieser Änderung bestanden Chromium und WebKit die externe Probe mit jeweils drei getrennten Sitzungen über dieselbe Adresse. Geprüft wurden einmalige Einladungen, sichtbare Fragen, private Antworten, beidseitige Zustimmung, Rückblicke, Melden, Löschen und Verlassen.
- Nach dem Wechsel zur persistenten Datenbank waren null Plätze vergeben und keine Beiträge vorhanden. Der Abruf der Startseite ohne Einladung ist möglich. Schreibversuche ohne Anmeldung werden abgewiesen. Die frühere .ai-Adresse ist keine gültige Herkunft für API-Anfragen.
## Abschluss und Löschfrist

Der Pilot bleibt bis zum ausdrücklichen Abschluss offen. Weder der erste Beitritt noch ein Ablauf von Einladungen oder Anmeldungen startet die Frist. Die Dienste app und retention gemeinsam mit mesh_compose up -d --wait app retention bereitstellen. Für eine Generalprobe eine vollständig getrennte Instanz verwenden.

Nur nach der Entscheidung des Betreibers zum tatsächlichen Pilotende den Befehl `mesh_compose exec -T app python pilot.py finish --confirm-end` ausführen. Er beendet den Zugang und setzt einmalig die Frist auf 30 Tage nach diesem Zeitpunkt. Der Bericht weist unter Pilotende die Zeitpunkte als Unix-Zeit aus. Bei laufendem Dienst prüft retention alle 30 Sekunden die Fälligkeit. War er offline, holt er die Löschung beim nächsten Start nach. Er entfernt die Teilnehmerdatensätze mit den verknüpften Daten aus der aktiven Datenbank. Die Abschlusszeitpunkte bleiben erhalten. Backups, Einladungsdateien und Kopien außerhalb der Datenbank separat berücksichtigen. Dienst bis zur Bestätigung der Löschung laufen lassen. Die Gültigkeit von Einladung und Sitzung sind davon unabhängig.
