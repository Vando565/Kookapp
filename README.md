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
