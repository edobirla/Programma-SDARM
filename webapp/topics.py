"""Argomento degli inni (amore, preghiera, salvezza…). Gli innari stampati sono già ordinati
per sezioni: dove la sezione è nota vale quella (SECTIONS), e il titolo può aggiungere un
secondo argomento. Per gli altri (e per gli inni aggiunti dopo) si guardano le parole in
italiano, spagnolo e rumeno. Chi guida può correggere dall'app (settings «hymn_topics»).
# ponytail: parole chiave pesate, non capisce le metafore; se serve, allungare SECTIONS
"""
import re
import unicodedata

# chiave -> (nome mostrato, inizi di parola senza accenti; «=» = parola intera; «*» = vale doppio)
TOPICS = {
    "lode": ("Lode e adorazione", "lod loda celebr glorif esalt osann alleluia aleluy aleluia halleluja ador magnific benedit benedic salm =inni =inno giubil "
             "alab load engrandec bendec bendit =himno =himnos jubil exalt "
             "laud laudat slavi slavit =slava preamari preaslav inalt binecuvant =cantati =osana mareti maret louv"),
    "amore": ("Amore di Dio", "*amor *amar =amo =ama amat amav amante carita =amas amad amo "
              "*iubir *iubest *iubi iubit dragost "),
    "preghiera": ("Preghiera", "*pregh *prega *orazion =prego supplic invoc =implor "
                  "*oracion *orar =oro =oramos *plegari *rog suplic ruego "
                  "*rugaciun *ruga =rog rugam =ingenunch"),
    "salvezza": ("Salvezza e grazia", "*salvezza salvat salvo =salva salvar perdon *grazia riscatt reden redent peccat lavat libert "
                 "*salvacion salv *gracia rescat pecad redimi limpi "
                 "*mantuir mantui *har =harul iertat iert pacat rascumpar spalat izbav"),
    "croce": ("La croce di Cristo", "*croce *calvari golgot =sangue crocif trafitt spine =agnello "
              "*cruz *calvario =sangre crucific =espinas cordero getseman ghetseman "
              "*cruce *crucea *golgot =sange =sangele rastign =spini =mielul =miel jertf"),
    "fede": ("Fede e fiducia", "*fede *fiduc *confid *cred affid =sicuro sicur rocca =roccia scudo "
             "*confi *fe =creo =creer roca refugio segur "
             "*credint *cred incred =stanca =stanc adapost =scut"),
    "consacrazione": ("Consacrazione", "*consacr =arrend =offro =dono ubbid obbed servir servo seguir seguire =seguo =seguiro =eccomi "
                      "*consagr *rindo entreg obedec seguir =sigo =seguire servir =tuyo "
                      "*predau *predat *inchin supun ascult urma urmez =sluj slujesc slujb =daruiesc daru"),
    "speranza": ("Conforto e speranza", "*speran *confort consol =pace riposo dolor affann pianto lacrim tempest "
                 "*esperan *consuel =paz descans dolor afan llant lagrim tempest =pena =penas "
                 "*nadejd *sperant *mangai =pace =pacea odihn durer =dureri lacrim =plans furtun necaz"),
    "ritorno": ("Ritorno di Gesù", "*ritorn *tornera *tornar =verra =viene presto =tromba =veglia vegliat =nuvole "
                "*volver *vendra *viene pronto trompet =velad =venida =nubes =regresa "
                "*revin *reveni *vine =veni =trambit trambita curand vegh =nori =norii"),
    "cielo": ("Cielo e vita eterna", "=ciel =cielo =patria =eterna =lassu paradis gerusalem sion =corona =dimora "
              "=cielo =patria =celestial paraiso jerusalen =sion =corona hogar mansion ciudad "
              "=cer =ceruri =patria ceresc vesnici paradis =rai ierusalim =sion =coroan cunun canaan"),
    "sabato": ("Sabato", "**sabato **sabat **sabado **sambat"),
    "parola": ("Parola di Dio", "**bibbia **parola **scrittur =legge comandament vangel "
               "**biblia **palabra **escritur =ley mandamient evangeli "
               "**cuvant **scriptur =legea =lege porunc evanghel"),
    "spirito": ("Spirito Santo", "**spirito consolatore =colomba =pentecost **espiritu paloma consolador **duh **duhul porumb"),
    "nascita": ("Nascita di Gesù", "**natal **betlem **bambin mangiatoi =pastori =culla =stella =magi =nato nacque "
                "**navidad **belen **pesebr =pastores =cuna =estrella nacio =niño =nino "
                "**craciun **betleem **iesl =pastori =pruncul =prunc =stea nascut =magii"),
    "risurrezione": ("Risurrezione", "**risor **risurr risuscit =tomba =vivente =vive **resucit **resurrec =tumba =vive "
                     "**inviat **invier =mormant mormantul"),
    "missione": ("Missione e testimonianza", "*mission *annunci *testimon proclam =andate raccogli mietitur messe semin lavor operai =mondo =battaglia soldat =stendardo avanti "
                 "*mision *anunci *testific proclam mies sembr trabaj obrer =soldados bandera estandart adelante luchar "
                 "*misiun vestiti =vestea =vesti *marturi secer seman lucrat =lucru =lucra ostas steag stindard =lupta inainte"),
    "creazione": ("Creazione e natura", "=creo creazion creator =natura =fiori =fiore =monti =mari =uccelli =stelle =sole =campi primaver "
                  "*creacion *creador natura =flores =montes =mares =aves =estrellas =sol primaver "
                  "creator natur =flori =floare =munti =mari =pasari =pasarele =stele =soare primavar =campul"),
    "giovani": ("Famiglia, bambini e giovani", "*famigl *bambini *fanciul *giovan *gioventu =mamma =madre sposi nozze "
                "*famili *niños *ninos *joven *juvent =madre =hogar boda =matrimonio "
                "*famili *copii *copil *copila *tiner *tineret =mama =mamei nunt =caminul"),
    "cena": ("Santa Cena e battesimo", "**battes **battez **cena =calice =pane =pan =vino **bautis **bautiz =copa =mesa **botez =cina =paine =painea =potir =vin =vinul =masa"),
    "giornata": ("Mattino, sera e saluto", "**mattin =alba aurora **sera =notte =giorno addio congedo =arrivederci "
                 "*manana aurora **noche =alba =tarde despedi =adios "
                 "**diminea =zori =zorii **seara =noapte =noaptea ramas"),
}


# innario (pezzo del nome della cartella) -> sezioni «da-a argomento», come nell'indice stampato
SECTIONS = {
    "avventista": "1-22 lode 23-32 creazione 33-34 fede 35-36 creazione 37 amore 38 lode 39-40 parola 41 amore 42 lode 43-46 parola "
                  "47-68 amore 69 speranza 70-79 consacrazione 80-101 salvezza 102-107 lode 108-116 amore 117-119 lode 120-140 nascita "
                  "141-146 risurrezione 147-165 ritorno 166-173 croce 174-187 spirito 188-193 amore 194-202 giovani 203-228 missione "
                  "229-244 sabato 245-269 speranza 270-282 salvezza 283 fede 284 salvezza 285-286 preghiera 287-298 lode 299-311 salvezza "
                  "312 fede 313-327 giornata 328-363 preghiera 364 fede 365 giornata 366-383 cielo 384-408 fede 409-429 lode "
                  "432-440 giovani 441-449 cena",
    "himnario": "1-22 lode 23-36 preghiera 37-52 giornata 53-59 amore 60-64 lode 65-76 creazione 77 lode 78-92 nascita 93-102 croce "
                "103-106 risurrezione 107-140 amore 141-157 lode 158-189 ritorno 190-203 spirito 204-209 parola 210-230 salvezza "
                "231-284 consacrazione 285-310 salvezza 311-315 ritorno 316-343 cielo 344-364 speranza 365-370 lode 371 amore 372 lode "
                "373 salvezza 374-390 preghiera 391-438 fede 439-465 preghiera 466-472 fede 473-505 consacrazione 506-522 missione "
                "523-525 consacrazione 532-533 amore 537-550 sabato 551-578 missione 579-587 cena 588-613 giovani",
    "crestine": "1-64 lode 65 croce 66-67 lode 68 fede 69-98 amore 99-112 nascita 113-129 croce 130-133 risurrezione 138-148 spirito "
                "149-160 parola 161-186 salvezza 187-195 preghiera 196-211 salvezza 212-257 fede 258-262 parola 263-267 consacrazione "
                "268-270 fede 271-308 consacrazione 309-333 speranza 334-377 consacrazione 378-383 amore 384-417 speranza 418-453 missione "
                "454-469 salvezza 470-543 ritorno 544-564 cielo 565-576 amore 577-616 sabato 617-640 preghiera 641-651 giornata "
                "652-658 cena 664-676 giovani 677-698 giornata 699-726 giovani 727-729 creazione",
    "azsmr": "1-73 lode 74-92 giornata 93-100 preghiera 101-107 giornata 108-141 sabato 142-174 amore 175-193 nascita 194-198 amore "
             "199-209 croce 210-252 speranza 253-269 salvezza 270-303 consacrazione 304-340 preghiera 341-344 lode 345-347 salvezza "
             "348-451 fede 452-457 consacrazione 459-488 speranza 489-524 ritorno 525-570 cielo 584-586 spirito 587-591 amore "
             "592-597 giovani 598-653 salvezza 654-689 missione 690-698 cena 700-711 giovani 713-722 speranza 723-731 lode "
             "732-737 parola 738-748 creazione 749-767 giovani",
}


def section_of(book, number):
    sec = next((v for k, v in SECTIONS.items() if k in fold(book)), "")
    if not sec or not str(number).isdigit():
        return ""
    w = sec.split()
    for span, topic in zip(w[::2], w[1::2]):
        a, _, b = span.partition("-")
        if int(a) <= int(number) <= int(b or a):
            return topic
    return ""


def fold(t):
    t = unicodedata.normalize("NFKD", (t or "").lower())
    return "".join(c for c in t if not unicodedata.combining(c))


def _compile():
    out = {}
    for k, (_, words) in TOPICS.items():
        by = {}
        for w in words.split():
            n = 1 + (len(w) - len(w.lstrip("*")))
            w = fold(w.lstrip("*"))
            by.setdefault(n, set()).add(w[1:] + r"\b" if w.startswith("=") else w)
        out[k] = [(n, re.compile(r"\b(?:" + "|".join(sorted(ws)) + ")")) for n, ws in by.items()]
    return out


_RX = _compile()


def topics_of(title, slides, book="", number=""):
    """Al massimo due argomenti, il più sicuro per primo. Il titolo pesa molto più del testo;
    nel testo conta in quante diapositive c'è la parola, così il ritornello non vince da solo."""
    ti, sl = fold(title), [fold(s) for s in dict.fromkeys(slides or [])]
    first = section_of(book, number)
    score = {}
    for k, rxs in _RX.items():
        in_title = any(rx.search(ti) for _, rx in rxs)
        p = sum(n * (4 * bool(rx.search(ti)) + sum(min(2, len(rx.findall(s))) for s in sl) / max(2, len(sl)) * 2) for n, rx in rxs)
        if p and k != first and (in_title or not first):
            score[k] = p
    best = sorted(score, key=lambda k: -score[k])
    if first:
        return [first] + [k for k in best[:1] if score[k] >= 8]
    return [k for i, k in enumerate(best[:2]) if score[k] >= (1.2 if i == 0 else max(2.5, score[best[0]] * 0.6))]
