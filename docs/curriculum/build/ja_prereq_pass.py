"""JA prerequisite pass (REVIEW_FABLE F-17): real intra-family prerequisites for N2-N1 (W9 G-rows).

Before this pass every W9 row had one prerequisite: its spiralOf target or the W15 cluster anchor.
These edges add the nearer sibling a learner should meet first (simpler / more frequent member of the
same family). Proposed by the curriculum-data builder from the W9 'confused with' column and common
N2/N1 teaching order; ai-drafted, needs review.
Rules applied at build time (build_all.apply_ja_prereq_pass): an edge is added only if
d(prereq) <= d(item) after all difficulty raises (monotonicity kept, no difficulty changes) and
the edge creates no cycle; every skipped edge is logged in build_log.json.
Cross-cluster edges are marked with a trailing '*' in the comment only; the data does not distinguish.
"""
PASS = {
    # C01 cause and reason
    "G005": ["G004"], "G008": ["G007"], "G011": ["G010"], "G014": ["G015"], "G016": ["G015"],
    "G017": ["G014"], "G018": ["G006"],
    # C02/C03 concession
    "G021": ["G023"], "G022": ["G021"], "G026": ["G025"], "G030": ["G020"], "G034": ["G031"],
    "G035": ["G021", "G020"], "G036": ["G025"], "G033": ["G041"], "G042": ["G041"],
    # C04 conditional
    "G040": ["G039"], "G043": ["G039"], "G046": ["G044"], "G047": ["G044"], "G048": ["G049"],
    "G050": ["G044"], "G051": ["G039"], "G052": ["G013"], "G053": ["G110"],  # G053<-G110 cross-cluster
    # C05 limitation and scope
    "G055": ["G054"], "G056": ["G055"], "G058": ["G057"], "G059": ["G056"], "G062": ["G061"], "G063": ["G061"],
    # C06 addition
    "G067": ["G069"], "G069": ["G068"], "G070": ["G068"], "G071": ["G067"], "G072": ["G067"], "G075": ["G067"],
    "G074": ["G073"],
    # C07 emphasis, extremes, minima
    "G077": ["G076"], "G078": ["G077"], "G080": ["G079"], "G084": ["G083"], "G085": ["G076"], "G086": ["G085"],
    "G087": ["G086"], "G089": ["G076"], "G219": ["G088"],  # G219<-G088 cross-cluster
    # C08 emotion
    "G090": ["G091"], "G093": ["G092"], "G095": ["G094"], "G096": ["G094"], "G097": ["G092"], "G099": ["G092"],
    # C09 obligation
    "G100": ["G101"], "G103": ["G100"], "G104": ["G100"], "G107": ["G106"], "G108": ["G106"], "G111": ["G110"],
    "G112": ["G111"], "G113": ["G107"],
    # C10 negation and impossibility
    "G115": ["G114"], "G116": ["G114"], "G117": ["G116"], "G118": ["G117"], "G119": ["G116"], "G120": ["G114"],
    "G122": ["G121"], "G123": ["G114"], "G124": ["G115"], "G125": ["G115"], "G126": ["G116"], "G127": ["G126"],
    "G128": ["G111"], "G129": ["G110"], "G130": ["G108"],  # last three cross-cluster
    # C11 judgement and inference
    "G132": ["G131"], "G133": ["G131"], "G138": ["G139"], "G143": ["G139"],
    # C12 tendency, state, degree
    "G145": ["G144"], "G146": ["G145"], "G147": ["G144"], "G148": ["G149"], "G150": ["G149"], "G151": ["G146"],
    "G155": ["G156"], "G157": ["G154"],
    # C13 sequence and time
    "G158": ["G161"], "G159": ["G158"], "G160": ["G161"], "G163": ["G162"], "G164": ["G162"], "G165": ["G161"],
    "G166": ["G161"], "G167": ["G161"], "G170": ["G169"], "G032": ["G165"],  # G032<-G165 cross-cluster
    # C14 occasion, trigger, stage
    "G173": ["G172"], "G175": ["G174"], "G176": ["G172"], "G178": ["G177"], "G179": ["G177"], "G180": ["G173"],
    "G181": ["G060"], "G183": ["G184"],  # G181<-G060 cross-cluster
    # C15 topic and viewpoint
    "G188": ["G185"], "G190": ["G189"], "G192": ["G189"], "G193": ["G194"], "G196": ["G193"],
    # C16 basis and correspondence
    "G199": ["G198"], "G200": ["G198"], "G201": ["G202"], "G205": ["G203"], "G207": ["G206"], "G209": ["G208"],
    "G211": ["G199"], "G213": ["G209", "G048"],
    # C17 comparison and contrast
    "G214": ["G215"], "G217": ["G218"], "G222": ["G221"],
    # C18 listing, quotation, naming
    "G225": ["G224"], "G226": ["G224"], "G228": ["G227"], "G229": ["G230"], "G231": ["G230"], "G233": ["G232"],
    "G235": ["G234"],
    # C19 literary and formal-written
    "G237": ["G236"], "G239": ["G238"], "G240": ["G236"], "G241": ["G236"], "G242": ["G236"], "G243": ["G236"],
    "G244": ["G052"], "G245": ["G236"], "G246": ["G236"], "G248": ["G247"],
    # C20 sentence endings
    "G251": ["G250"], "G252": ["G250"], "G253": ["G137"], "G256": ["G250"], "G257": ["G250"],
    "G261": ["G254", "G132"],
    # C21 voice, giving/receiving
    "G263": ["G262"], "G266": ["G265"],
    # C22 spoken and colloquial
    "G273": ["G272"], "G279": ["G278"], "G282": ["G278"],
}
