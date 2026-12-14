# Mijn Keukenboek

Een kookboek-app voor eigen gerechten: hapjes (koud en warm), hoofdgerechten en desserts,
met ingrediënten die je in één klik kopieert, foto's, variaties per gerecht en een
boodschappenlijst die alles samentelt en per winkelafdeling groepeert.

Alles draait in de browser. Geen server, geen account, geen build-stap.

## Bestanden

| Bestand | Wat het is |
|---|---|
| `index.html` | De volledige app. Eén bestand: HTML, CSS en JavaScript samen. |
| `recepten.json` | De startrecepten, los bijgevoegd als backup en om te herstellen. |
| `logo.png` | Het logo op volle grootte, met doorzichtige achtergrond. |
| `icon-180.png`, `icon-192.png`, `icon-512.png` | Het logo als pictogram, voor je startscherm en het tabblad. |
| `site.webmanifest` | Zorgt dat de app met logo en zonder browserbalk opent. |
| `firebase-config.js` | Hier vul je je Firebase-gegevens in om het kookboek te delen. Leeg laten = alles blijft lokaal. |
| `opslag-firebase.js` | De code die met de gedeelde database praat. Hier moet je niets aan veranderen. |
| `firestore.rules` | De beveiligingsregels die je in Firebase plakt. |

De startrecepten zitten ook al ín `index.html`, dus de app werkt meteen.
Het logo in de kop van de pagina zit ook in `index.html` zelf ingebakken, dus dat
werkt ook als je enkel dat ene bestand zou gebruiken.

## Online zetten met GitHub Pages

1. Maak een nieuwe repository op GitHub, bijvoorbeeld `keukenboek`.
2. Sleep alle bestanden hierboven naar de repository (**Add file → Upload files**) en bevestig met **Commit changes**.
3. Ga naar **Settings → Pages**.
4. Bij *Source* kies je **Deploy from a branch**, bij *Branch* kies je `main` en de map `/ (root)`. Klik **Save**.
5. Na een minuut staat de app op `https://<jouw-gebruikersnaam>.github.io/keukenboek/`.

Zet die link op je startscherm (op iPhone: Deel → *Zet op beginscherm*) en je hebt hem als app op je gsm.

Je kan `index.html` ook gewoon lokaal openen door erop te dubbelklikken — ook dan werkt alles.

## Waar je gegevens staan

| Wat | Waar |
|---|---|
| Recepten en instellingen | `localStorage` van je browser |
| Foto's | `IndexedDB` van je browser |

Dat betekent: **de gegevens staan op het toestel waarop je ze ingeeft.** Wat je op je laptop
toevoegt, verschijnt niet vanzelf op je gsm. Ook niet in een privévenster, en niet als je de
browsergegevens wist.

Gebruik daarom onderaan de pagina de knoppen **Backup maken** en **Backup herstellen**:
dat exporteert en importeert je recepten als JSON-bestand. Zo zet je ze ook over naar een
ander toestel. *Let op: foto's zitten niet in die backup, die blijven op het toestel zelf.*

Wil je de startrecepten terugzetten, dan herstel je `recepten.json`.

## De app gebruiken

**Nieuw gerecht** — knop rechtsboven. Ingrediënten geef je in als één per lijn, met de
hoeveelheid vooraan:

```
1500 gr Gehakt
3 flessen Tomatensaus
1 el olijfolie
snuifje zout
```

Omdat de hoeveelheid vooraan staat, kan de app omrekenen naar een ander aantal personen
en gelijke ingrediënten over meerdere gerechten samentellen.

**Variaties** — voor een gerecht met losse onderdelen, zoals oesters met mignonette, gepofte
kappers of ponzu. Elk onderdeel heeft eigen ingrediënten en werkwijze, en je vinkt per keer aan
wat je maakt. Enkel het aangevinkte belandt op de boodschappenlijst.

**Boodschappenlijst** — vink gerechten aan op de kaartjes en open de lijst via de knop bovenaan.
Dezelfde ingrediënten worden opgeteld en gegroepeerd per winkelafdeling.

- **⇅ Volgorde** zet de afdelingen in de volgorde van jouw winkel.
- Klopt een ingrediënt niet? Kies rechts op die lijn een andere afdeling. De app onthoudt dat
  voortaan voor dat ingrediënt.
- **Kopieer lijst** geeft een propere tekstlijst met de afdelingen als kopjes.

## Technisch

Vanilla JavaScript, geen frameworks en geen externe libraries. Licht en donker thema volgen
je systeeminstelling. Getest in Chrome, Safari en Firefox.

## Samen gebruiken: één kookboek voor iedereen

Standaard heeft elk toestel zijn eigen kookboek. Wil je dat anderen zien wat jij
toevoegt, dan zet je er een gratis database achter: **Firebase Firestore**. Geen
kredietkaart nodig, en het project valt niet stil als je het een tijd niet gebruikt.

Hoe het daarna werkt: iedereen met je link ziet jouw recepten en foto's, zonder
account en zonder iets te installeren. Toevoegen en wijzigen kan enkel jij, nadat
je je met je Google-account hebt aangemeld.

### Vooraf: je huidige recepten veiligstellen

Open de app op het toestel waar je recepten op staan en klik onderaan op
**Backup maken**. Je krijgt een `recepten.json` met alles erin — foto's inbegrepen.
Bewaar dat bestand, je hebt het straks nodig.

### De tien minuten klikwerk

1. Ga naar **console.firebase.google.com** en meld aan met je Google-account.
   Klik **Project toevoegen**, geef het een naam (bijvoorbeeld `kookapp`).
   Google Analytics mag je uitzetten.
2. In het project links: **Build → Firestore Database → Create database**.
   Kies **production mode** en als locatie **eur3 (europe-west)**. Klik Enable.
3. **Build → Authentication → Get started**. Tabblad *Sign-in method*, kies
   **Google**, zet hem aan, kies je e-mailadres als support-mail, en bewaar.
4. Nog in Authentication: tabblad **Settings → Authorized domains → Add domain**
   en vul `vando565.github.io` in. *Sla deze stap niet over,* anders weigert het
   aanmelden op je eigen site.
5. Klik op het **tandwiel → Project settings**. Scrol naar *Your apps* en klik het
   web-icoon `</>`. Geef de app een naam en registreer. Je krijgt nu een blokje
   `firebaseConfig` met zes regels te zien.
6. Neem die zes waarden over in **`firebase-config.js`** en upload dat bestand naar
   je repository. Die sleutels zijn niet geheim — ze horen in een website te staan.
   Wat anderen mogen, bepalen de regels in stap 8.
7. Open je site en klik rechtsboven op **Aanmelden**. Meld aan met Google.
   De knop toont daarna je voornaam.
8. Terug in Firebase: **Firestore Database → Rules**. Plak de inhoud van
   `firestore.rules` en vervang `VUL-HIER-JOUW-GEBRUIKERS-ID-IN` door je eigen ID.
   Dat vind je in **Authentication → Users**, kolom *User UID*. Klik **Publish**.
9. Open je site en klik onderaan op **Backup herstellen**. Kies de `recepten.json`
   van daarnet. Je recepten en foto's staan nu in de gedeelde database.

Klaar. Stuur je link door en laat iemand anders kijken.

### Goed om weten

- **Open de app via het webadres**, niet door `index.html` aan te klikken. Een
  browser weigert de gedeelde opslag te laden vanaf een bestand op je schijf.
  Zonder Firebase-gegevens werkt dubbelklikken wél gewoon.
- **Meld je aan op elk toestel** waarop je wil kunnen toevoegen — je gsm én je
  laptop. Lezen hoeft niemand zich voor aan te melden.
- **Foto's** worden voor het versturen verkleind tot ongeveer 900 pixels en in de
  database zelf bewaard. De aparte bestandsopslag van Firebase zit namelijk niet
  in het gratis plan. Op een scherm zie je het verschil niet.
- **Backup maken** blijft werken en haalt nu alles uit de gedeelde database,
  foto's inbegrepen.
