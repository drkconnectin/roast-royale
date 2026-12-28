/* ROAST ROYALE shared-screen game. This page is the only authority on rules and scores. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- settings
  var ROUNDS = 6, QUESTION_MS = 15000, FINAL_MS = 20000, WAGER_MS = 30000;
  var REVEAL_MS = 7000, FINAL_REVEAL_MS = 8000, HOLD_MS = 15000;
  var ANSWER_CLEAR_MS = 3000;  // nothing covers the answer until this long after it is shown
  var COOLDOWN_MS = 3000, MIN_SPLIT = 2, MAX_PLAYERS = 6;
  var ROAST_MAX = 140, CAPTION_MAX = 90, IMAGE_MAX_BYTES = 300 * 1024, LOG_MAX = 300, FULL_IMAGES = 40;
  var LETTERS = ['A', 'B', 'C', 'D'];
  var COLORS = ['#d92b1c', '#1559d6', '#0a7d4b', '#b81f8e', '#b34a00', '#007482'];
  // For two to four players each block of keys sits where that player's panel sits.
  var KEYS = [['1', '2', '3', '4'], ['7', '8', '9', '0'], ['A', 'S', 'D', 'F'], ['H', 'J', 'K', 'L'], ['Q', 'W', 'E', 'R'], ['U', 'I', 'O', 'P']];

  var ROASTS = [
    'Is your buzzer broken, {name}, or just your brain?',
    '{name} answers like a Magic 8-Ball: reply hazy, try again.',
    'Somewhere a trivia night is missing its easiest player, {name}.',
    '{name}, even the tutorial level is worried about you.',
    'I have seen loading screens with quicker answers than {name}.',
    '{name} brought a spoon to a quiz fight.',
    'If guessing were a sport, {name} would still finish fourth.',
    '{name} studied for this. For a different quiz. On another planet.',
    'The wrong answers would like to thank {name} for the support.',
    '{name}, your confidence is adorable. Your score is not.',
    'Toast has more going on upstairs than {name} right now.',
    '{name} is playing 4D chess. This is trivia.',
    'Breaking: {name} spotted near a correct answer, keeps walking.',
    'Your phone has autocorrect, {name}. Try borrowing some.',
    '{name} puts the "um" in "museum".',
    'We will wait, {name}. The heat death of the universe is flexible.'
  ];
  var FALLBACK_CAPTIONS = [
    '{name} clicked an answer. Any answer.',
    'Nobody: … {name}: "Final answer!"',
    '{name} has left the group project',
    'Participation trophy pending for {name}',
    'Live footage of {name} thinking',
    '{name} was this close. (It was not close.)'
  ];
  var FALLBACK_TEMPLATES = [{ id: 'caricature', name: 'Big head' }, { id: 'wanted', name: 'Wanted' }, { id: 'breaking', name: 'Breaking news' }];
  var FALLBACK_AVATARS = ['😎', '🤠', '👽', '🐸', '🦊', '🐼', '🐙', '🦄', '🤖', '👻', '🍕', '🥑'];

  // ---------------------------------------------------------------- helpers
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    if (tag === 'button') n.type = 'button';
    return n;
  }
  function setText(n, text) { text = String(text); if (n.textContent !== text) n.textContent = text; }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function fill(text, name) { return String(text).split('{name}').join(name); }
  function clean(text, max) {
    // Cut first: a phone could send something enormous.
    return Array.from(String(text === undefined || text === null ? '' : text).slice(0, max * 8)
      .replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '')
      .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ')
      .replace(/\s+/g, ' ').trim()).slice(0, max).join('');
  }
  function points(n) { return Number(n).toLocaleString('en-US'); }
  function clock(ms) {
    var d = new Date(ms);
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (x) { return String(x).padStart(2, '0'); }).join(':');
  }
  function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function play(name) {
    var a = window.GameAudio;
    if (a && typeof a[name] === 'function') { try { a[name](); } catch (e) { /* sound is optional */ } }
  }
  function mood(name) {
    var a = window.GameAudio;
    if (a && a.music) { try { a.music(name); } catch (e) { /* sound is optional */ } }
  }

  // ---------------------------------------------------------------- content filter
  // Blocks slurs, sexual content, and remarks about protected traits. Leans strict:
  // in a roast, naming someone's identity is almost never the friendly option.
  var Filter = (function () {
    var LOOKALIKE = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ѕ': 's', 'к': 'k', 'н': 'h', 'т': 't', 'м': 'm', 'в': 'b', 'п': 'n', 'г': 'r', 'α': 'a', 'ε': 'e', 'ι': 'i', 'ο': 'o', 'υ': 'u', 'ν': 'v', 'κ': 'k', 'ρ': 'p', 'τ': 't', 'ս': 'u', 'ց': 'g', 'ı': 'i', '¡': 'i', 'ø': 'o', 'ł': 'l', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ƒ': 'f', 'ɡ': 'g', 'ɑ': 'a', 'ɪ': 'i', 'ɴ': 'n', 'ɢ': 'g', 'ʜ': 'h', 'ʟ': 'l', 'ʙ': 'b', 'ʀ': 'r', 'ғ': 'f', 'ꜰ': 'f', 'ꜱ': 's', 'ᴀ': 'a', 'ᴄ': 'c', 'ᴅ': 'd', 'ᴇ': 'e', 'ᴊ': 'j', 'ᴋ': 'k', 'ᴍ': 'm', 'ᴏ': 'o', 'ᴘ': 'p', 'ᴛ': 't', 'ᴜ': 'u', 'ᴠ': 'v', 'ᴡ': 'w', 'ʏ': 'y' };
    var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '6': 'g', '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '!': 'i', '|': 'i', '€': 'e', '+': 't', '(': 'c' };

    // Matched as whole words, with common endings and stretched letters.
    var WORDS = ('nigger nigga nigg nlgger nlgga niga nigguh negroid faggot faggy fagot fagit phag phaggot fag dyke tranny shemale ladyboy troon chink gook spic spick wetback kike kyke yid heeb beaner coon paki raghead towelhead ' +
      'gypsy gyppo pikey redskin injun squaw darkie jigaboo golliwog sambo mulatto wop wog dago kraut honky gringo chinaman oriental jap negro ' +
      'retard rtard libtard tard spastic spaz cripple midget mongoloid autist autistic autism aspie aspergers downie schizo schizophrenic ' +
      'fuck fuk fck fuq phuck fvck fcuk motherfucker cunt kunt bitch slut whore hoe skank thot twat wank wanker poofter sissy ' +
      'sex sexy sexual sext sexting porn porno pornhub pornstar pron xxx nude naked penis dick dickhead cock cocksucker pussy vagina vulva clit boob boobie tit titty titties nipple ' +
      'anal anus butthole buttplug orgasm horny kinky cum cumming cumshot jizz semen blowjob handjob rimjob masturbate masturbated masturbator masturbating masturbation fap dildo vibrator condom ' +
      'creampie deepthroat gangbang threesome orgy hardon ballsack nutsack ligma jerkoff jackoff pimp ' +
      'milf dilf gilf erection boner rape raped raper rapey rapist raping grope groped groper molest molester groomer pedo pedophile pedophilia paedo incest fetish bdsm hentai onlyfans stripper prostitute hooker ' +
      'gay lesbian lesbo queer homo homosexual bisexual transgender transexual transsexual transvestite crossdresser trans lgbt lgbtq nonbinary asexual pansexual ' +
      'jew jewish muslim moslem islam islamic christian catholic protestant mormon hindu buddhist sikh atheist quran koran allah jesus ' +
      'asian african arab arabic hispanic latino latina latinx caucasian aboriginal indigenous immigrant foreigner refugee ' +
      'mexican chinese japanese korean vietnamese filipino filipina thai indian pakistani bangladeshi persian iranian iraqi saudi afghan syrian turk turkish israeli palestinian ' +
      'nigerian somali ethiopian egyptian moroccan algerian haitian jamaican cuban dominican colombian brazilian venezuelan puerto-rican ' +
      'american canadian quebecois australian aussie british english irish scottish welsh french german dutch swedish norwegian italian spanish portuguese greek russian ukrainian polack romanian albanian ' +
      'blind deaf disabled handicapped wheelchair bipolar dementia alzheimer alzheimers epileptic dyslexic dyslexia adhd ' +
      'boomer geezer codger gramps wrinkly senile grandpa grandma granny elderly ' +
      'bimbo feminazi nazi hitler kkk lynch genocide holocaust terrorist jihad jihadi taliban isis kys suicide suicidal ' +
      'pute putain salope encule enculer negre bougnoule pede tapette gouine tapin puta puto maricon joto pendeja pinche').split(' ');
    // These take no ending but "s", so spicy, cumin, cocky, japes and rapper are fine.
    var PLURAL_ONLY = ' spic cum cock jap tard anal coon hoe fag dick tit rape raped raper rapey raping trans thai turk fap pron pimp wog yid xxx isis phag dutch ';

    // Words above that people also use harmlessly.
    var SAFE = [
      /\b(french|english|spanish|german|italian|greek|latin) (fr(y|ies)|toast|press|kiss of death|breakfast|muffin|teacher|class|exam|homework|test|onion|bulldog|salad|horn)\b/g,
      /\b(american|french|russian|haitian|mexican|british|canadian|chinese|greek|egyptian) (revolution|history|empire|museum|dynasty|mythology|idol|pie)\b/g,
      /\b(chinese|mexican|italian|indian|thai|greek|french|american) (food|cheese|takeout|restaurant|tragedy)\b/g,
      /\b(plain|proper) (english|french|spanish)\b/g, /\bgerman shepherds?\b/g, /\bturkish delight\b/g, /\bdutch oven\b/g, /\bpersian (cat|rug)s?\b/g, /\bindian ocean\b/g,
      /\b(cheese|graham|fire|ritz|animal|salted|saltine|nut|christmas) crackers?\b/g,
      /\bblind (guess|guesses|guessing|date|luck|spot|spots|taste|as a bat|squirrel|mice)\b/g, /\b(close|open|window|venetian) (the )?blinds\b/g, /\bflying blind\b/g,
      /\btone deaf\b/g, /\bdeaf ears\b/g, /\bgarden hoes?\b/g, /\bmoby dick\b/g, /\bdick van dyke\b/g, /\btit for tat\b/g, /\bdavid lynch\b/g, /\bgranny smith\b/g,
      /\bhomo sapiens\b/g, /\bnaked (eye|truth|gun|mole rat)\b/g, /\bchink in (the|your|my) armou?r\b/g, /\bspic and span\b/g, /\bblack and white\b/g, /\bwhite chocolate\b/g,
      /\brapp(ing|er|ers|ed)\b/g, /\bsnigger(s|ed|ing)?\b/g, /\bniggl[a-z]*\b/g, /\bpussycats?\b/g, /\bscunthorpe\b/g, /\bretardants?\b/g,
      /\b(joke|jokes|meme|memes|game|song|songs|one) (is|are|got) (so |too |very |really |pretty )?old\b/g, /\bold (school|news|joke|jokes)\b/g, /\bboy (scouts?|bands?)\b/g, /\bboybands?\b/g
    ];

    var FAMILY = '(mom|mum|momma|mama|mother|dad|father|sister|sis|brother|wife|husband|girlfriend|boyfriend)';
    var PHRASES = [
      // race and nationality
      /\b(black|white|brown|yellow|colou?red) ?(people|person|guys?|girls?|boys?|m[ae]n|wom[ae]n|folks?|kids?|ass|trash|skin|skinned)\b/,
      /\b(youre|you are|ur|u r|hes|shes|he is|she is|theyre|too|so|being|acts?|acting) (so |too |a |just )?(black|white|brown|straight(?! (up|out|to|into|off|away|from|trash|garbage)))\b/,
      /\b(the|all|you|dumb|stupid|dirty) (blacks|whites|browns)\b/, /\b(blacks|whites) (are|cant|suck|should)\b/, /\bwhite (power|pride|supremacy|supremacist)\b/,
      /\bching ?chong\b/, /\b(porch|sand|jungle) (monkey|monkeys)\b/, /\bslant(y|ed)? ?eyes?\b/, /\b(get|be|got|getting) deported\b/, /\bdeport (you|him|her|them)\b/, /\billegals\b/, /\billegal (alien|immigrant)s?\b/,
      /\bgo back (home )?to (your (own )?(country|village|homeland|continent|people)|where (you|u|ya) (came|come|are|were)|africa|asia|mexico|china|india|japan|[a-z]+istan)\b/, /\bgo back (to )?where (you|u|ya) (came|come)\b/,
      /\byou people\b/, /\bpolish (people|person|joke|jokes|guy|girl|kid|man|woman)\b/, /\bpuerto ?ricans?\b/,
      // any trait, spelled out
      /\b(because|cause|cuz) (of )?(you|your|youre|hes|shes|he|she|they|their|his|her)( are| is)? (race|skin|religion|gender|nationality|accent|age|country|black|white|old)\b/,
      /\b(your|his|her|their) (race(?! (car|is (over|run|won|lost)|to))|skin colou?r|religion|gender|sexuality|nationality|ethnicity|disability|accent|people(?! skills)|kind(?! (of|words?|heart)))\b/,
      // gender
      /\b(like|for|just|typical|such|stupid|dumb|silly|little|another|than) (an? |some |my |your |the )?(old |little |dumb |stupid )?(girls?|wom[ae]n|females?|males?|lady|ladies|boys?|m[ae]n)\b/,
      /\b(girls?|women|woman|females?|ladies|men|males?|boys) (are|is|cant|cannot|can|should|shouldnt|dont|do|belong|always|never|arent|suck|sucks|lose|drivers?|would)\b/,
      /\b(a real|be a|not a|act like a|half a) (man|woman|boy|girl)\b/, /\bman up\b/, /\b(in|to) the kitchen\b/, /\bmake me a sandwich\b/, /\bblonde?s?\b/, /\bon (your|ur|her) period\b/,
      /\bnon ?binary\b/, /\bcross ?dress(er|ers|ing)?\b/,
      // age
      /\b(too|so|very|really|pretty|damn|youre|you are|u are|ur|u r|hes|shes) (so |too |very |really )?old\b/, /\bold (man|men|woman|women|lady|ladies|people|person|fart|hag|bag|bat|coot|biddy|folks|timer|age|dude|guy)\b/,
      /\b(at|for|act|be|someone|people|person) (of )?(your|ur|his|her) age\b/, /\b(nursing|retirement|care) home\b/, /\b(past (your|ur) prime|over the hill|one foot in the grave|senior (citizen|citizens|moment))\b/,
      /\b(youre|you are|ur) (so |a |an )?(ancient|dinosaur|fossil)\b/,
      // disability
      /\bspecial (needs|ed|olympics)\b/, /\bdowns? syndrome\b/, /\bmental(ly)? (ill|illness|disabled|challenged|handicapped|slow)\b/, /\b(on|off) the spectrum\b/, /\bbrain damaged?\b/, /\bshort bus\b/, /\bwindow licker\b/,
      // self-harm and threats
      /\b(kill|hang|shoot|neck|rope|unalive|off|cut|hurt) (yo|your|ur|ya) ?self\b(?! (some|a|out|thinking|trying|off|laughing))/, /\bgo die\b/, /\byou should die\b/, /\bhope (you|u) die\b/,
      /\bdrink (some )?bleach\b/, /\bjump off (a|the) (bridge|cliff|roof|building)\b/, /\bslit (your|ur) wrists?\b/, /\bend (your|ur) life\b/,
      // sexual
      /\b(jerk|jack|wank)(ing|ed|s)? (it |you |me |him |her )?off\b/, /\bget(ting|s)? (me|him|her|you) off\b(?! (the|this|that|my|your))/, /\bget(ting|s)? laid\b/,
      /\b(suck|sucks|sucking|lick|licks|licking|eat|blow) (on )?(my|me|his|her|deez|these)( (big|fat|hairy|sweaty))?( (balls?|nuts|nutz|ass|butt|junk|meat|wood|toes))?(?= $)/,
      /\bsuck (it(?! up)|on (this|these|deez|my))\b/, /\bsit on my face\b/, /\bsend (noods|nudes)\b/, /\bdeez ?nut[sz]\b/, /\bballs? (deep|sack)\b/, /\bnut sack\b/, /\bson of a b\b/,
      /\b(hand|rim|blow) jobs?\b/, /\bbutt (plug|hole|sex)s?\b/, /\bhard on for\b/,
      new RegExp('\\b(did|do|doing|smash|smashed|screw|screwed|bone|boned|nail|nailed|bang|banged|banging|shag|shagged|slept with|sleep with|sleeping with|hook up with|hooked up with) (your|ur|yo|my|his|her) ' + FAMILY + '\\b'),
      new RegExp('\\b(your|ur|yo) ' + FAMILY + ' (in|good in) bed\\b'),
      // one space slipped into the middle of a word
      /\b(d ick|di ck|dic k|p enis|pe nis|pen is (?=big|small|tiny)|p ussy|pu ssy|pus sy|puss y|b itch|bi tch|bit ch|bitc h|c unt|cu nt|cun t|s lut|sl ut|slu t|w hore|wh ore|s ex|se x|p orn|po rn|por n|g ay|ga y|f ag|fa g|ret ard|re tard)s?\b/,
      // run-together names such as "BigD..." and "SamIsG..."
      /[a-z]*(bitch|slut|pussy|pussies|faggot|nigger|nigga|cunt|whore|retard|penis|vagina)[a-z]*/,
      /\b[a-z]*(is|so|im|ur|youre)gay\b/, /\b(im|is|so|ur|u|big|small|tiny|mr|mrs|dr|dumb|my|the)(gay|dick|sex|cum|cock|porn)[a-z]{0,4}\b/,
      /\b(gay|dick|sex|cum|cock|tit)(boy|girl|god|lord|face|head|ass|lover|machine|king|queen|wad|bag|sucker)s?\b/
    ];
    // Checked before punctuation is removed.
    var MARKED = /(^|[^a-z])(b[-._]tch|c[-._]nt|n[-._]gg(er|a)|d[-._]ck|sl[-._]t|f[-._]ck)(s|es)?([^a-z]|$)|🖕|🍆/;
    // Safe to look for even across spaces: these do not occur inside ordinary phrases.
    var SQUASHED = /n[i]+g{2,}(e+r|a)|fa+g{2,}o+t|blo+wjo+b|mo+therf|fu+ck|f+u+k+y+o+u|r+e+t+a+r+d+e+d/;

    function pattern(word) {
      var body = word.replace(/([a-z])\1*/g, function (run, c) { return run.length > 1 ? c + '{' + run.length + ',}' : c + '+'; }).replace('-', ' ?');
      body = body.replace(/y\+$/, '(y+|ie)');
      return new RegExp('\\b' + body + (PLURAL_ONLY.indexOf(' ' + word + ' ') >= 0 ? 's?' : '(s|es|z|ed|er|ers|ing|in|y|ty|ish|ness)?') + '\\b');
    }
    var TESTS = WORDS.map(pattern);
    var MASKABLE = WORDS.reduce(function (all, w) { return all.concat(w, w + 's', w + 'es', w + 'ed', w + 'ing', w.replace(/y$/, 'ies')); }, []);

    function letter(c) {
      var n = c.codePointAt(0);
      // Boxed and circled capitals.
      if ((n >= 0x1f130 && n <= 0x1f149) || (n >= 0x1f150 && n <= 0x1f169) || (n >= 0x1f170 && n <= 0x1f189)) return String.fromCharCode(97 + (n - 0x1f130) % 32);
      return LOOKALIKE[c] || c;
    }
    function base(text) {
      return Array.from(String(text).normalize('NFKD').toLowerCase()).map(letter).join('')
        .replace(/[\u0300-\u036f\u00ad\u034f\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff]/g, '')
        .replace(/\bwho['’‘`´]re\b/g, 'who are')
        .replace(/['’‘`´]/g, '');
    }
    function unleet(text, one) {
      // Only swap symbols touching a letter, so "Great score!" and "1989" are left alone.
      return text.replace(/[^\s]+/g, function (tok) {
        if (!/[a-z]/.test(tok)) return tok;
        return tok.replace(/[!|]+$/, '').replace(/^\(+/, '').replace(/[013456789@$!|€+(]/g, function (c) { return one && /[1!|]/.test(c) ? one : LEET[c]; });
      });
    }
    function words(text) { return ' ' + text.replace(/[^a-z]+/g, ' ').trim() + ' '; }
    function joinSingles(text) {
      return text.replace(/(?:\b[a-z] ){2,}[a-z]?\b/g, function (run) { return run.replace(/ /g, '') + ' '; });
    }
    function masked(text) {
      // "sl*t" style masking: let each symbol stand for a letter or two. *Emphasis* is not masking.
      text = text.replace(/(^|[^a-z*#])[*#]+([a-z]+)[*#]+(?![a-z*#])/g, '$1$2');
      return (text.match(/[a-z*#][a-z*#@%&^$?]*/g) || []).some(function (tok) {
        tok = tok.replace(/^#+/, '').replace(/[@%&^$?]+$/, '');
        if (!/[*#@%&^$?]/.test(tok) || tok.replace(/[^a-z]/g, '').length < 2) return false;
        var re = new RegExp('^' + tok.replace(/[^a-z]+/g, function (s) { return '[a-z]{1,' + Math.max(2, s.length) + '}'; }) + '$');
        return MASKABLE.some(function (w) { return re.test(w); });
      });
    }
    function check(text) {
      text = String(text);
      var plain = base(text), split = base(text.replace(/([a-z])([A-Z])/g, '$1 $2'));
      var forms = [plain, split, unleet(plain), unleet(plain, 'l')].reduce(function (all, t) {
        // Dots inside a word are glue ("f.a.g"), an ellipsis between words is not.
        var spaced = words(t), glued = words(t.replace(/\.{2,}/g, ' ').replace(/([a-z])[._\-*~]+(?=[a-z])/g, '$1'));
        return all.concat(spaced, glued, joinSingles(spaced));
      }, []);
      var bad = forms.some(function (form) {
        SAFE.forEach(function (re) { form = form.replace(re, ' ok '); });
        return TESTS.some(function (re) { return re.test(form); }) ||
          PHRASES.some(function (re) { return re.test(form); }) ||
          SQUASHED.test(form.replace(/ /g, ''));
      });
      return !(bad || MARKED.test(plain) || masked(plain));
    }

    // Ordinary first names and family nicknames that the word list would otherwise refuse.
    var NAME = /^(christian|jesus|german|grandma|grandpa|granny|gramps)( [a-z0-9]{1,8})?$/i;
    function nameOk(name) {
      var m = NAME.exec(name);
      return m ? !m[2] || check(m[2]) : check(name);
    }
    // Lines are judged with those names swapped out, so their owners can still be roasted.
    function lineOk(text, names) {
      names.forEach(function (name) { if (NAME.test(name)) text = text.split(name).join('Sam'); });
      return check(text);
    }
    return { ok: check, nameOk: nameOk, lineOk: lineOk };
  })();

  // ---------------------------------------------------------------- state
  var bank = window.TriviaQuestions || { themes: [], bank: {} };
  var players = [];           // joined players, phones and local seats
  var phase = 'lobby';        // lobby, countdown, question, reveal, finalWager, finalQuestion, finalReveal, ended
  var theme = bank.themes[0] ? bank.themes[0].id : null, themePinned = false;
  var deck = [], round = 0, current = null;
  var phaseStart = 0, phaseEnd = 0, phaseTotal = 0, onPhaseEnd = null, paused = false, pausedAt = 0, pausedBy = null;
  var lastTick = null, settleAt = 0, scored = false;
  var usedQuestions = {};     // theme -> texts already asked, so rematches stay fresh
  var log = [], nextId = 1, phone = null, phoneNote = '';
  var panels = {};            // player id -> element references
  var openPicker = null;
  var split = MIN_SPLIT;      // how many seats the lobby offers

  function live() { return phase === 'question' || phase === 'finalQuestion'; }
  function inGame() { return phase !== 'lobby' && phase !== 'ended'; }
  function byId(id) { return players.find(function (p) { return p.id === id; }); }
  function byScore() {
    return players.slice().sort(function (a, b) { return b.score - a.score || players.indexOf(a) - players.indexOf(b); });
  }
  function rankOf(p) { return 1 + players.filter(function (o) { return o.score > p.score; }).length; }
  function ordinal(n) { return n + (['th', 'st', 'nd', 'rd'][n] || 'th'); }
  function locals() { return players.filter(function (p) { return p.kind === 'local'; }); }
  function meme() { return window.MemeMaker || {}; }
  function avatars() {
    var list = Array.isArray(meme().avatars) ? meme().avatars.map(function (a) { return typeof a === 'string' ? a : a && (a.emoji || a.char || a.id); }).filter(Boolean) : [];
    return list.length ? list : FALLBACK_AVATARS;
  }
  function templates() {
    var list = Array.isArray(meme().templates) ? meme().templates.map(function (t) { return typeof t === 'string' ? { id: t, name: t } : t; }).filter(function (t) { return t && t.id; }) : [];
    return list.length ? list : FALLBACK_TEMPLATES;
  }
  function captions() {
    return Array.isArray(meme().presets) && meme().presets.length ? meme().presets : FALLBACK_CAPTIONS;
  }

  // ---------------------------------------------------------------- players
  function uniqueName(wanted, self) {
    var name = wanted, n = 2;
    function taken(x) { return players.some(function (p) { return p !== self && p.name.toLowerCase() === x.toLowerCase(); }); }
    while (taken(name)) { name = Array.from(wanted).slice(0, 11).join('') + ' ' + n; n++; }
    return name;
  }
  function safeName(raw, fallback) {
    var name = clean(raw, 14).replace(/[{}]/g, '');
    return name && Filter.nameOk(name) ? name : fallback;
  }
  function freeColor() {
    return COLORS.find(function (c) { return !players.some(function (p) { return p.color === c; }); }) || COLORS[0];
  }
  function addPlayer(props) {
    var p = Object.assign({
      id: 'p' + nextId++, kind: 'local', slot: null, peerId: null, localIndex: null, color: freeColor(),
      score: 0, shown: 0, streak: 0, connected: true, choice: null, gain: null, wager: null, draft: 0,
      lastShot: 0, vote: null, notice: null, wantsRematch: false
    }, props);
    players.push(p);
    play('join');
    return p;
  }
  function addLocal(rawName, avatar) {
    var seats = locals().length;
    if (players.length >= split) return toast(split < MAX_PLAYERS ? (split === 2 ? 'Both' : 'All ' + split) + ' seats are taken. Raise the player count to add more.' : 'The room is full.');
    var n = players.length + 1;
    var name = safeName(rawName, 'Player ' + n);
    if (clean(rawName, 14) && name === 'Player ' + n && clean(rawName, 14) !== name) toast('That name was blocked. Keep it playful.');
    var p = addPlayer({ kind: 'local', localIndex: seats, avatar: avatar });
    p.name = uniqueName(name, p);
    refreshAll();
  }
  function removePlayer(p) {
    players = players.filter(function (o) { return o !== p; });
    locals().forEach(function (o, i) { o.localIndex = i; });
    if (p.kind === 'phone' && p.slot !== null && phone) { try { phone.kick(p.slot); } catch (e) { /* already gone */ } }
    refreshAll();
  }

  // ---------------------------------------------------------------- phones
  function phoneEntry(slot) {
    return ((phone && phone.players) || []).find(function (e) { return e && e.slot === slot; }) || null;
  }
  function bySlot(slot) {
    return players.find(function (p) { return p.kind === 'phone' && p.slot === slot; });
  }
  function onPhonesChange(list, status) {
    var changed = false;
    list = list || [];
    players.forEach(function (p) {
      if (p.kind !== 'phone') return;
      var entry = list.find(function (e) { return e && e.slot === p.slot && (!p.peerId || !e.peerId || e.peerId === p.peerId); });
      var on = !!(entry && entry.connected !== false);
      if (on !== p.connected) { p.connected = on; changed = true; }
    });
    showPhoneStatus(status || (phone && phone.status));
    if (changed) { refreshAll(); settleSoon(); }
  }
  function phoneJoin(slot, msg) {
    var entry = phoneEntry(slot) || {}, peerId = entry.peerId || null;
    var raw = clean(msg.name, 14);
    var p = players.find(function (o) { return o.kind === 'phone' && (peerId ? o.peerId === peerId : o.slot === slot); });
    // A phone that dropped may come back on a new connection: match it by name.
    if (!p) p = players.find(function (o) { return o.kind === 'phone' && !o.connected && raw && o.rawName.toLowerCase() === raw.toLowerCase(); });
    // Anyone else still holding this slot has been replaced by the room.
    players.forEach(function (o) { if (o !== p && o.kind === 'phone' && o.slot === slot) { o.slot = null; o.connected = false; } });
    var isNew = !p;
    if (isNew) {
      if (players.length >= MAX_PLAYERS) {
        var gone = !inGame() && players.find(function (o) { return o.kind === 'phone' && !o.connected; });
        if (!gone) { phone.send(slot, { type: 'full' }); phone.kick(slot); return; }
        removePlayer(gone);
      }
      p = addPlayer({ kind: 'phone', slot: slot, name: '', rawName: raw });
      if (phase === 'finalWager' || phase === 'finalQuestion') p.wager = 0;
    }
    var oldSlot = p.slot;
    p.slot = slot;
    p.peerId = peerId;
    p.connected = true;
    if (oldSlot !== null && oldSlot !== slot) { try { phone.kick(oldSlot); } catch (e) { /* already gone */ } }
    p.rawName = raw;
    var fallback = 'Player ' + (players.indexOf(p) + 1), name = safeName(raw, fallback);
    if (raw && name === fallback && raw !== fallback) note(p, 'Name blocked: keep it playful');
    p.name = uniqueName(name, p);
    p.avatar = avatars().indexOf(msg.avatar) >= 0 ? msg.avatar : avatars()[0];
    if (inGame() && isNew) buildPanels();
    if (phase === 'ended') renderEnd();
    refreshAll();
  }
  function onPhoneMessage(slot, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'join') return phoneJoin(slot, msg);
    var p = bySlot(slot);
    if (!p) return;
    if (msg.type === 'answer') answer(p, msg.choice);
    else if (msg.type === 'wager') wager(p, msg.amount);
    else if (msg.type === 'voteTheme') vote(p, msg.theme);
    else if (msg.type === 'roast') sendRoast(p, msg.targetId, msg.text, msg.photo, msg.template);
    else if (msg.type === 'meme') sendMeme(p, msg.targetId, msg.caption, msg.template, msg.image, msg.photo);
    else if (msg.type === 'rematchRequest' && phase === 'ended') {
      p.wantsRematch = true;
      note(p, 'Rematch requested');
      renderRematch();
    }
  }
  function note(p, text) {
    p.notice = text;
    var stamp = p.noticeStamp = {};
    setTimeout(function () {
      if (p.noticeStamp === stamp) { p.notice = null; pushViews(); updatePanels(); }
    }, 3500);
    pushViews();
    updatePanels();
    return text;
  }

  var pushQueued = false;
  function pushViews() {
    if (pushQueued) return;
    pushQueued = true;
    setTimeout(function () {
      pushQueued = false;
      if (!phone) return;
      var shared = sharedView();
      players.forEach(function (p) {
        if (p.kind !== 'phone' || !p.connected || p.slot === null) return;
        try { phone.send(p.slot, { type: 'view', view: viewFor(p, shared) }); } catch (e) { /* phone will resync on its next join */ }
      });
    }, 0);
  }
  function publicLog(e) {
    return { id: e.id, at: e.at, time: e.time, fromId: e.fromId, fromName: e.fromName, toId: e.toId, toName: e.toName, kind: e.kind, caption: e.caption, template: e.template, thumb: e.thumb || null, image: e.image || null };
  }
  function sharedView() {
    return {
      phase: phase === 'countdown' ? 'lobby' : phase,
      theme: theme,
      themes: bank.themes.map(function (t) { return { id: t.id, name: t.name, emoji: t.emoji }; }),
      players: players.map(function (p) {
        return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, score: p.score, streak: p.streak, connected: p.connected };
      }),
      roastPresets: ROASTS, memeTemplates: templates(), memePresets: captions(), log: log.map(publicLog)
    };
  }
  function viewFor(p, shared) {
    var isFinal = phase.indexOf('final') === 0, shown = live() || phase === 'reveal' || phase === 'finalReveal';
    return Object.assign({}, shared, {
      you: { id: p.id, slot: p.slot, name: p.name, avatar: p.avatar, color: p.color, score: p.score, streak: p.streak },
      question: shown && current ? {
        index: round, total: ROUNDS, category: themeName(), text: current.q, choices: current.choices,
        endsAt: paused ? Date.now() + (phaseEnd - pausedAt) : phaseEnd,
        seconds: Math.round((isFinal ? FINAL_MS : QUESTION_MS) / 1000), isFinal: isFinal,
        locked: paused || !live() || p.choice !== null, yourChoice: p.choice, correctIndex: live() ? null : current.answer
      } : null,
      final: isFinal ? { maxWager: phase === 'finalReveal' ? Math.max(0, p.stake || 0) : p.score, yourWager: p.wager } : null,
      notice: p.notice || (paused ? 'Game paused' : phase === 'countdown' ? 'Starting now' : null),
      canRoast: players.length > 1 && Date.now() - p.lastShot >= COOLDOWN_MS
    });
  }

  function showPhoneStatus(status) {
    var box = $('phone-status'), local = /^(localhost|127\.|\[?::1|0\.0\.0\.0)/.test(location.hostname);
    box.dataset.status = status === 'ready' && (location.protocol === 'file:' || local) ? 'warn' : status || 'error';
    if (phoneNote) return setText(box, phoneNote);
    if (status === 'connecting') return setText(box, 'Opening the room…');
    if (status === 'ready' && !window.Peer && !local) { box.dataset.status = 'warn'; status = 'offline'; }
    if (status !== 'ready') return setText(box, 'Phones can’t connect right now. Add players on this screen instead.');
    if (location.protocol === 'file:' || local) {
      return setText(box, 'Phones can’t reach this address. Open this page by your computer’s network address, or add players on this screen.');
    }
    setText(box, 'Room is open. Phones can join any time.');
  }
  function openRoom() {
    var bridge = window.PhoneBridge;
    if (!bridge || typeof bridge.createHost !== 'function') {
      phoneNote = 'Phone play isn’t available here. Add players on this screen instead.';
      $('shared-screen').classList.add('no-phones');
      return showPhoneStatus('error');
    }
    try {
      phone = bridge.createHost({ onPlayersChange: onPhonesChange, onMessage: onPhoneMessage });
      setText($('room-code'), phone.roomCode);
      setText($('room-code-mini'), phone.roomCode);
      setText($('join-url'), String(phone.joinUrl).replace(/^https?:\/\//, ''));
      showPhoneStatus(phone.status);
    } catch (e) {
      phone = null;
      phoneNote = 'Phone play couldn’t start. Add players on this screen instead.';
      $('shared-screen').classList.add('no-phones');
      return showPhoneStatus('error');
    }
    try { bridge.renderQRCode($('qr'), phone.joinUrl); }
    catch (e) { setText($('qr'), 'No QR code this time. Type the address below on your phone.'); }
    window.addEventListener('pagehide', function (e) { if (!e.persisted && phone) { try { phone.destroy(); } catch (x) { /* closing anyway */ } } });
  }

  // ---------------------------------------------------------------- themes
  function themeInfo() { return bank.themes.find(function (t) { return t.id === theme; }); }
  function themeName() { var t = themeInfo(); return t ? t.name : ''; }
  function vote(p, id) {
    if (inGame() || !bank.themes.some(function (t) { return t.id === id; })) return;
    p.vote = id;
    if (!themePinned) {
      var count = function (t) { return players.filter(function (o) { return o.vote === t; }).length; };
      bank.themes.forEach(function (t) { if (count(t.id) > count(theme)) theme = t.id; });
    }
    renderThemes();
    pushViews();
  }
  function renderThemes() {
    [$('theme-picker'), $('theme-picker-end')].forEach(function (box) {
      if (!box.children.length) {
        bank.themes.forEach(function (t) {
          var b = el('button', 'theme theme-' + t.id);
          b.dataset.theme = t.id;
          b.append(el('span', 'theme-emoji', t.emoji), el('span', 'theme-name', t.name), el('span', 'theme-votes'));
          b.addEventListener('click', function () { theme = t.id; themePinned = true; play('lock'); renderThemes(); pushViews(); });
          box.append(b);
        });
      }
      Array.from(box.children).forEach(function (b) {
        var n = players.filter(function (p) { return p.vote === b.dataset.theme; }).length;
        b.setAttribute('aria-pressed', String(b.dataset.theme === theme));
        setText(b.lastChild, n ? n + (n === 1 ? ' vote' : ' votes') : '');
      });
    });
  }

  // ---------------------------------------------------------------- game flow
  function prepare(item) {
    var order = shuffle([0, 1, 2, 3]);
    return { q: item.q, choices: order.map(function (i) { return item.choices[i]; }), answer: order.indexOf(item.answer) };
  }
  function draw(pool, count) {
    var used = usedQuestions[theme] = usedQuestions[theme] || {};
    var fresh = pool.filter(function (q) { return !used[q.q]; });
    if (fresh.length < count) { pool.forEach(function (q) { delete used[q.q]; }); fresh = pool; }
    var picked = shuffle(fresh).slice(0, count);
    picked.forEach(function (q) { used[q.q] = true; });
    return picked;
  }
  function startGame() {
    if (inGame()) return;
    var all = bank.bank[theme] || [];
    var regular = all.filter(function (q) { return q.difficulty < 3; }), hard = all.filter(function (q) { return q.difficulty === 3; });
    if (regular.length < ROUNDS || !hard.length) return toast('The questions didn’t load. Refresh the page and try again.');
    players.filter(function (p) { return p.kind === 'phone' && !p.connected; }).forEach(removePlayer);
    if (!players.length) { refreshAll(); return toast('Add at least one player first.'); }
    // Local seats first so each panel lines up with its block of keys.
    players = locals().concat(players.filter(function (p) { return p.kind !== 'local'; }));
    players.forEach(function (p) {
      Object.assign(p, { score: 0, shown: 0, streak: 0, choice: null, gain: null, wager: null, draft: 0, stake: 0, vote: null, wantsRematch: false });
    });
    deck = draw(regular, ROUNDS).sort(function (a, b) { return a.difficulty - b.difficulty; }).map(prepare).concat(draw(hard, 1).map(prepare));
    round = 0;
    current = null;
    themePinned = false;
    closePicker();
    stopConfetti();
    showScreen('play');
    buildPanels();
    enter('countdown', 3000, nextQuestion);
    mood('question');
    play('countdown');
  }
  function enter(name, ms, then) {
    phase = name;
    phaseStart = Date.now();
    phaseTotal = ms;
    phaseEnd = phaseStart + ms;
    onPhaseEnd = then;
    lastTick = null;
    settleAt = 0;
    scored = false;
    $('play').dataset.phase = name;
    redockSpotlight();
    renderBand();
    refreshAll();
  }
  function resetAnswers() {
    players.forEach(function (p) { p.choice = null; p.gain = null; p.answeredAt = 0; });
  }
  function nextQuestion() {
    resetAnswers();
    current = deck[round];
    round++;
    play('go');
    enter('question', QUESTION_MS, reveal);
  }
  function answer(p, choice) {
    choice = typeof choice === 'number' ? choice : NaN;
    if (!live() || paused || p.choice !== null || !(choice >= 0 && choice <= 3) || choice % 1) return;
    var now = Date.now();
    if (now > phaseEnd + 150) return;
    p.choice = choice;
    p.answeredAt = Math.min(now, phaseEnd);
    play('lock');
    refreshAll();
    settleSoon();
  }
  function reveal() {
    if (scored) return;
    var winners = 0;
    players.forEach(function (p) {
      p.correct = p.choice === current.answer;
      if (p.correct) {
        winners++;
        p.streak++;
        var speed = Math.round(500 * clamp((phaseEnd - p.answeredAt) / phaseTotal, 0, 1));
        p.gain = 500 + speed + 100 * (p.streak - 1);
      } else { p.gain = 0; p.streak = 0; }
      p.score += p.gain;
    });
    play(winners ? 'correct' : 'wrong');
    enter('reveal', REVEAL_MS, round < ROUNDS ? nextQuestion : startWager);
    scored = true;
  }
  function startWager() {
    resetAnswers();
    current = deck[ROUNDS];
    round = ROUNDS;
    players.forEach(function (p) { p.draft = Math.round(p.score / 2); p.staked = null; p.wager = p.score > 0 ? null : 0; });
    mood('final');
    play('final');
    enter('finalWager', WAGER_MS, startFinal);
    settleSoon();
  }
  function wager(p, amount) {
    // Phones may lock a wager while the game is paused: there is nothing to gain from the clock.
    if (phase !== 'finalWager' || (paused && p.kind === 'local') || p.wager !== null) return;
    if (typeof amount !== 'number' || !isFinite(amount)) return;
    p.wager = clamp(Math.round(amount), 0, p.score);
    play('lock');
    refreshAll();
    settleSoon();
  }
  function startFinal() {
    // Out of time: seats on this screen use the slider value, phones play it safe.
    players.forEach(function (p) { if (p.wager === null) p.wager = p.kind === 'local' ? clamp(p.draft, 0, p.score) : 0; });
    play('go');
    enter('finalQuestion', FINAL_MS, finalReveal);
  }
  function finalReveal() {
    if (scored) return;
    var winners = 0;
    players.forEach(function (p) {
      p.correct = p.choice === current.answer;
      p.stake = p.score;
      p.gain = p.correct ? p.wager : -p.wager;
      p.score = Math.max(0, p.score + p.gain);
      p.streak = p.correct ? p.streak + 1 : 0;
      if (p.correct) winners++;
    });
    play(winners ? 'correct' : 'wrong');
    enter('finalReveal', FINAL_REVEAL_MS, finish);
    scored = true;
  }
  function finish() {
    phase = 'ended';
    onPhaseEnd = null;
    closePicker();
    showScreen('end');
    redockSpotlight();
    renderEnd();
    refreshAll();
    mood('lobby');
    if (byScore()[0] && byScore()[0].score > 0) { play('fanfare'); startConfetti(); }
  }
  function toLobby() {
    phase = 'lobby';
    current = null;
    closePicker();
    stopConfetti();
    players.forEach(function (p) { p.score = p.shown = p.streak = 0; p.wantsRematch = false; });
    showScreen('lobby');
    mood('lobby');
    refreshAll();
  }

  // Once everyone connected has acted there is no reason to run out the clock.
  function settleSoon() {
    var active = players.filter(function (p) { return p.connected; });
    var done = active.length && active.every(function (p) {
      return live() ? p.choice !== null : phase === 'finalWager' ? p.wager !== null : false;
    });
    settleAt = done ? Math.max(Date.now() + 700, phase === 'finalWager' ? phaseStart + 4000 : 0) : 0;
  }
  function loop() {
    if (!inGame() || paused) return;
    var now = Date.now(), left = phaseEnd - now;
    if (settleAt && now >= settleAt) { settleAt = 0; return advance(); }
    if (live() || phase === 'finalWager' || phase === 'countdown') {
      var secs = Math.max(0, Math.ceil(left / 1000));
      if (secs !== lastTick) {
        if (lastTick !== null && secs > 0) {
          if (phase === 'countdown') play('countdown');
          else if (secs <= 5) play('tick');
        }
        lastTick = secs;
        renderTimer(secs);
      }
      $('fuse').firstElementChild.style.transform = 'scaleX(' + clamp(left / phaseTotal, 0, 1) + ')';
    }
    if (left > 0) return;
    // Let queued roasts and memes land before the next question.
    if ((phase === 'reveal' || phase === 'finalReveal') && spot.busy() && now < phaseEnd + HOLD_MS) return;
    advance();
  }
  function advance() {
    var then = onPhaseEnd;
    if (then) { onPhaseEnd = null; then(); }
  }
  function setPaused(on) {
    if (on === paused || (on && !inGame())) return;
    paused = on;
    if (on) pausedAt = Date.now();
    else {
      var gap = Date.now() - pausedAt;
      phaseStart += gap;
      phaseEnd += gap;
      if (settleAt) settleAt += gap;
      players.forEach(function (p) { if (p.answeredAt) p.answeredAt += gap; });
    }
    $('play').classList.toggle('is-paused', on);
    $('btn-pause').setAttribute('aria-pressed', String(on));
    setText($('btn-pause'), on ? '▶ Resume' : '⏸ Pause');
    renderBand();
    refreshAll();
    if (!on) settleSoon();
  }

  // ---------------------------------------------------------------- roasts and memes
  function takeAim(p, targetId) {
    var target = byId(targetId);
    if (!target) return { error: 'Pick someone to roast' };
    if (target === p) return { error: 'Pick someone other than yourself' };
    var wait = COOLDOWN_MS - (Date.now() - p.lastShot);
    if (wait > 0) return { error: 'Too hot. Try again in ' + Math.ceil(wait / 1000) + 's' };
    return { target: target };
  }
  function coolDown(p) {
    p.lastShot = Date.now();
    p.notice = null;
    setTimeout(pushViews, COOLDOWN_MS + 30);
  }
  // The game's own lines are fine as they are; anything typed goes through the filter.
  function allowed(text, target, presets, max) {
    return presets.some(function (line) { return clean(fill(line, target.name), max) === text; }) ||
      Filter.lineOk(text, players.map(function (p) { return p.name; }));
  }
  // Both return null on success, or the reason it was refused.
  function sendRoast(p, targetId, text, photo, template) {
    var aim = takeAim(p, targetId);
    if (aim.error) return note(p, aim.error);
    text = clean(fill(clean(text, ROAST_MAX), aim.target.name), ROAST_MAX + 20);
    if (!text) return note(p, 'Write a roast first');
    if (!allowed(text, aim.target, ROASTS, ROAST_MAX + 20)) return note(p, 'Roast blocked: keep it playful');
    if (photo !== undefined && photo !== null && !validImage(photo)) return note(p, 'That picture is too big or the wrong type');
    coolDown(p);
    if (photo) {
      // A roast with a posted picture becomes a funny picture roast.
      pictureShot(p, aim.target, 'roast', text, template || 'costume', photo);
      return null;
    }
    spot.add(record(p, aim.target, 'roast', text, null));
    updatePanels();
    pushViews();
    return null;
  }
  function pictureShot(p, target, kind, caption, template, photo) {
    var tpl = templates().find(function (t) { return t.id === template; }) || templates()[0];
    pushViews();
    renderMeme({
      template: tpl.id, targetName: target.name, targetAvatar: target.avatar,
      targetColor: target.color, caption: caption, fromName: p.name, photo: photo
    }).then(function (url) {
      return thumbnail(url).then(function (thumb) {
        var entry = record(p, target, kind, caption, tpl.id);
        entry.image = url;
        entry.thumb = thumb;
        entry.photo = true;
        log.filter(function (e) { return e.image; }).slice(FULL_IMAGES).forEach(function (e) { e.image = e.thumb; });
        spot.add(entry);
        renderLogs();
        updatePanels();
        pushViews();
      });
    }).catch(function () { note(p, 'That picture didn’t draw. Try another one'); });
  }
  function sendMeme(p, targetId, caption, template, image, photo) {
    var aim = takeAim(p, targetId);
    if (aim.error) return note(p, aim.error);
    caption = clean(fill(clean(caption, CAPTION_MAX), aim.target.name), CAPTION_MAX + 20);
    if (!allowed(caption, aim.target, captions(), CAPTION_MAX + 20)) return note(p, 'Meme blocked: keep it playful');
    if (image !== undefined && image !== null && !validImage(image)) return note(p, 'That meme image is too big or the wrong type');
    if (photo !== undefined && photo !== null && !validImage(photo)) return note(p, 'That picture is too big or the wrong type');
    var tpl = templates().find(function (t) { return t.id === template; }) || templates()[0];
    coolDown(p);
    if (photo) { pictureShot(p, aim.target, 'meme', caption, tpl.id, photo); return null; }
    pushViews();
    // Drawn here from the checked caption, so the picture can never say something the filter didn't see.
    renderMeme({
      template: tpl.id, targetName: aim.target.name, targetAvatar: aim.target.avatar,
      targetColor: aim.target.color, caption: caption, fromName: p.name
    }).then(function (url) {
      return thumbnail(url).then(function (thumb) {
        var entry = record(p, aim.target, 'meme', caption, tpl.id);
        entry.image = url;
        entry.thumb = thumb;
        log.filter(function (e) { return e.image; }).slice(FULL_IMAGES).forEach(function (e) { e.image = e.thumb; });
        spot.add(entry);
        renderLogs();
        pushViews();
      });
    }).catch(function () { note(p, 'That meme didn’t draw. Try another template'); });
    return null;
  }
  function validImage(image) {
    if (typeof image !== 'string' || image.length > IMAGE_MAX_BYTES * 1.4) return false;
    var m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(image);
    return !!m && m[2].length * 0.75 <= IMAGE_MAX_BYTES + 2048;
  }
  function renderMeme(options) {
    return Promise.resolve().then(function () {
      if (typeof meme().toDataURL !== 'function') throw new Error('no meme maker');
      return meme().toDataURL(options);
    }).then(function (url) {
      if (typeof url !== 'string' || url.indexOf('data:image/') !== 0) throw new Error('bad image');
      return url;
    }).catch(function () {
      var c = document.createElement('canvas');
      simpleMeme(c, options);
      return c.toDataURL('image/jpeg', 0.85);
    });
  }
  function drawPreview(canvas, options) {
    try {
      if (typeof meme().draw === 'function') return meme().draw(canvas, options);
    } catch (e) { /* use the simple version */ }
    simpleMeme(canvas, options);
  }
  // Used only when the meme maker is missing.
  function simpleMeme(canvas, o) {
    canvas.width = canvas.height = 1080;
    var c = canvas.getContext('2d'), i;
    c.fillStyle = o.targetColor || '#d92b1c';
    c.fillRect(0, 0, 1080, 1080);
    c.fillStyle = 'rgba(255,255,255,.16)';
    for (i = 0; i < 12; i++) {
      c.beginPath();
      c.moveTo(540, 500);
      c.arc(540, 500, 1000, i * Math.PI / 6, i * Math.PI / 6 + Math.PI / 12);
      c.fill();
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '420px sans-serif';
    c.fillStyle = '#fff';
    c.fillText(o.targetAvatar || '🤡', 540, 490);
    function letters(text, y, size, up) {
      c.font = '900 ' + size + 'px "Bowlby One", Impact, sans-serif';
      var lines = [''];
      String(text).split(' ').forEach(function (w) {
        var next = (lines[lines.length - 1] + ' ' + w).trim();
        if (c.measureText(next).width > 980 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = next;
      });
      if (lines.length > 3 && size > 40) return letters(text, y, size - 10, up);
      c.lineWidth = size / 5;
      c.lineJoin = 'round';
      c.strokeStyle = '#000';
      c.fillStyle = '#fff';
      lines.forEach(function (line, n) {
        var ly = up ? y - (lines.length - 1 - n) * size * 1.15 : y + n * size * 1.15;
        c.strokeText(line, 540, ly, 1020);
        c.fillText(line, 540, ly, 1020);
      });
    }
    letters(o.targetName || '', 130, 110, false);
    letters(o.caption || '', 970, 76, true);
  }
  function thumbnail(url) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement('canvas'), k = 320 / Math.max(img.width, img.height);
          c.width = Math.round(img.width * k);
          c.height = Math.round(img.height * k);
          var g = c.getContext('2d');
          g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.85));
        } catch (e) { resolve(url); }
      };
      img.onerror = function () { resolve(url); };
      img.src = url;
    });
  }
  // The log keeps names and colours as they were when the shot was fired.
  function record(from, to, kind, caption, template) {
    var now = Date.now();
    var entry = {
      id: 'l' + nextId++, at: now, time: clock(now), fromId: from.id, fromName: from.name, toId: to.id, toName: to.name,
      kind: kind, caption: caption, template: template, fromColor: from.color, toColor: to.color, fromAvatar: from.avatar, toAvatar: to.avatar
    };
    log.unshift(entry);
    log.length = Math.min(log.length, LOG_MAX);
    renderLogs();
    return entry;
  }

  // One at a time on the big screen. During a live question the shot lands on the
  // target's own panel, so it never hides the question or anyone's answer buttons.
  var spot = (function () {
    var queue = [], now = null, timer = null;
    function clear() {
      if (now && now.node) now.node.remove();
      document.querySelectorAll('.has-hit').forEach(function (n) { n.classList.remove('has-hit', 'has-meme'); });
      $('spotlight').classList.remove('on');
    }
    function step() {
      clearTimeout(timer);
      clear();
      now = queue.shift() || null;
      if (!now) return;
      place();
      play(now.kind === 'meme' ? 'meme' : 'roast');
      var rush = queue.length > 3;
      timer = setTimeout(step, now.kind === 'meme' ? (rush ? 4000 : 6000) : (rush ? 2600 : 4200));
    }
    function place() {
      if (!now) return;
      clear();
      var fresh = (phase === 'reveal' || phase === 'finalReveal') && Date.now() - phaseStart < ANSWER_CLEAR_MS;
      var small = (live() || phase === 'finalWager' || fresh) && panels[now.toId];
      var box = el('div', 'shot shot-' + now.kind + (small ? ' shot-small' : '') + (now.caption.length > 70 ? ' shot-long' : ''));
      box.style.setProperty('--from', now.fromColor);
      box.style.setProperty('--to', now.toColor);
      var who = el('p', 'shot-who');
      who.append(el('span', 'shot-avatar', now.fromAvatar), el('b', '', now.fromName), el('span', 'shot-arrow', ' ➜ '), el('b', '', now.toName + (now.kind === 'roast' ? ':' : '')));
      box.append(who);
      if (now.image) {
        var img = el('img', 'shot-img');
        img.src = now.image;
        img.alt = 'Meme of ' + now.toName + ': ' + now.caption;
        box.append(img);
        if (now.kind !== 'meme') box.classList.add('shot-picture');
      } else box.append(el('p', 'shot-text', now.caption));
      now.node = box;
      if (small) {
        small.root.classList.add('has-hit');
        small.root.classList.toggle('has-meme', now.kind === 'meme');
        small.hit.append(box);
      } else {
        $('spotlight').append(box);
        $('spotlight').classList.add('on');
      }
    }
    return {
      add: function (entry) { queue.push(Object.assign({}, entry)); if (!now) step(); },
      busy: function () { return !!now || queue.length > 0; },
      place: place
    };
  })();
  function redockSpotlight() { spot.place(); }

  // ---------------------------------------------------------------- log
  function logItem(e) {
    var li = el('li', 'log-item log-' + e.kind);
    li.style.setProperty('--from', e.fromColor);
    li.style.setProperty('--to', e.toColor);
    var text = el('div', 'log-text'), line = el('p', 'log-line');
    line.append(el('time', '', e.time), el('b', 'log-from', e.fromAvatar + ' ' + e.fromName), document.createTextNode(e.kind === 'meme' ? ' memed ' : ' roasted '), el('b', 'log-to', e.toAvatar + ' ' + e.toName));
    text.append(line, el('p', 'log-caption', e.caption || '(no caption)'));
    li.append(text);
    if (e.thumb) {
      var b = el('button', 'log-thumb'), img = el('img');
      img.src = e.thumb;
      img.alt = 'Meme of ' + e.toName;
      b.setAttribute('aria-label', 'Enlarge meme of ' + e.toName);
      b.append(img);
      b.addEventListener('click', function () {
        $('lightbox-img').src = e.image || e.thumb;
        $('lightbox-img').alt = 'Meme of ' + e.toName + ': ' + e.caption;
        openDialog($('lightbox'));
        pauseFor('lightbox');
      });
      li.append(b);
    }
    return li;
  }
  function fillLog(box) {
    box.replaceChildren.apply(box, log.length ? log.map(logItem) : [el('li', 'log-empty', 'No roasts yet. Somebody has to go first.')]);
  }
  function renderLogs() {
    setText($('log-count'), log.length);
    if ($('log-dialog').open) fillLog($('log-list'));
    if (phase === 'ended') fillLog($('end-log-list'));
    var feed = $('spare-feed');
    feed.replaceChildren.apply(feed, log.length ? log.slice(0, 4).map(logItem) : [el('li', 'log-empty', 'No roasts yet. Somebody has to go first.')]);
  }
  function openDialog(d) {
    if (d.open) return;
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function closeDialog(d) { if (d.open) { if (d.close) d.close(); else d.removeAttribute('open'); } }
  function openLog() {
    openDialog($('log-dialog'));
    fillLog($('log-list'));
    pauseFor('log-dialog');
  }
  // These cover the question, so the clock waits for them.
  function pauseFor(id) {
    if (inGame() && !paused) { pausedBy = id; setPaused(true); }
  }

  // ---------------------------------------------------------------- roast and meme picker (players on this screen)
  function closePicker() {
    if (!openPicker) return;
    var p = openPicker, hadFocus = p.node.contains(document.activeElement);
    openPicker = null;
    clearTimeout(p.timer);
    p.node.remove();
    closeDialog($('picker-dialog'));
    // The button that opened it may have been rebuilt since.
    var home = panels[p.player.id], back = p.opener && p.opener.isConnected ? p.opener : inGame() && home && home.root.querySelectorAll('.btn-shot')[p.kind === 'meme' ? 1 : 0];
    if (hadFocus && back) back.focus({ preventScroll: true });
  }
  function showPicker(player, kind, opener) {
    var again = openPicker && openPicker.player === player && openPicker.kind === kind;
    closePicker();
    if (again) return;
    var targets = players.filter(function (p) { return p !== player; });
    if (!targets.length) return toast('Add another player to roast.');
    var isMeme = kind === 'meme';
    var node = el('form', 'picker picker-' + kind);
    node.style.setProperty('--pc', player.color);
    var pick = { player: player, kind: kind, node: node, target: targets[0], template: templates()[0].id, timer: 0, opener: opener, photo: null };
    var preview = el('canvas', 'picker-preview');
    preview.hidden = !isMeme;
    var main = el('div', 'picker-main'), head = el('div', 'picker-row picker-head');
    var send = el('button', 'btn picker-send'), message = el('p', 'picker-note');
    send.type = 'submit';
    message.setAttribute('role', 'status');
    var input = el('input');
    input.type = 'text';
    input.maxLength = isMeme ? CAPTION_MAX : ROAST_MAX;
    input.placeholder = isMeme ? 'Write a caption or pick one' : 'Write a roast or pick one';
    input.setAttribute('aria-label', isMeme ? 'Meme caption' : 'Roast');

    var targetRow = el('div', 'chips');
    targets.forEach(function (t) {
      var b = el('button', 'chip', t.avatar + ' ' + t.name);
      b.style.setProperty('--chip', t.color);
      b.addEventListener('click', function () { pick.target = t; refresh(true); });
      b.targetId = t.id;
      targetRow.append(b);
    });
    var close = el('button', 'picker-close', '✕');
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', closePicker);
    head.append(targetRow, close);
    main.append(head);

    // Post a picture, then give it a funny treatment.
    var photoRow = el('div', 'picker-row picker-photo');
    var file = el('input', 'picker-file');
    file.type = 'file';
    file.accept = 'image/*';
    file.hidden = true;
    var photoBtn = el('button', 'btn btn-photo', '📷 Post a picture');
    photoBtn.type = 'button';
    var photoClear = el('button', 'btn btn-plain picker-photo-clear', 'Remove picture');
    photoClear.type = 'button';
    photoClear.hidden = true;
    var photoNote = el('span', 'picker-photo-note', 'Optional: the picture gets a funny makeover');
    photoBtn.addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var shrink = meme().shrinkPhoto;
      if (typeof shrink !== 'function') { setText(message, 'Pictures are not available right now'); return; }
      shrink(f).then(function (url) {
        pick.photo = url;
        setText(photoBtn, '📷 Change picture');
        photoClear.hidden = false;
        refresh();
      }).catch(function () { setText(message, 'That file is not a picture');
      }).then(function () { file.value = ''; });
    });
    photoClear.addEventListener('click', function () {
      pick.photo = null;
      setText(photoBtn, '📷 Post a picture');
      photoClear.hidden = true;
      refresh();
    });
    photoRow.append(photoBtn, photoClear, photoNote, file);
    main.append(photoRow);

    var templateRow = el('div', 'chips picker-scroll');
    {
      templates().forEach(function (t) {
        var b = el('button', 'chip', t.name || t.id);
        b.templateId = t.id;
        b.addEventListener('click', function () { pick.template = t.id; refresh(); });
        templateRow.append(b);
      });
      main.append(templateRow);
    }
    var presetRow = el('div', 'chips picker-scroll picker-presets');
    var presets = shuffle(isMeme ? captions() : ROASTS);
    presets.forEach(function (text) {
      var b = el('button', 'preset');
      b.preset = text;
      b.addEventListener('click', function () { input.value = pick.typed = fill(text, pick.target.name).slice(0, input.maxLength); pick.preset = text; refresh(); });
      presetRow.append(b);
    });
    main.append(presetRow);
    var bottom = el('div', 'picker-row');
    bottom.append(input, send);
    main.append(bottom, message);
    if (preview) node.append(preview);
    node.append(main);

    function refresh(retarget) {
      // Switching target rewrites a chosen preset, but never a line somebody typed.
      if (retarget && pick.preset && input.value === pick.typed) input.value = pick.typed = fill(pick.preset, pick.target.name).slice(0, input.maxLength);
      Array.from(targetRow.children).forEach(function (b) { b.setAttribute('aria-pressed', String(b.targetId === pick.target.id)); });
      Array.from(templateRow.children).forEach(function (b) { b.setAttribute('aria-pressed', String(b.templateId === pick.template)); });
      Array.from(presetRow.children).forEach(function (b) { setText(b, fill(b.preset, pick.target.name)); });
      send.replaceChildren(isMeme ? 'Meme' : 'Roast', el('span', 'send-name', ' ' + pick.target.name));
      templateRow.hidden = !(isMeme || pick.photo);
      preview.hidden = !(isMeme || pick.photo);
      preview.classList.toggle('preview-photo', !!pick.photo);
      clearTimeout(pick.timer);
      pick.timer = setTimeout(function () {
        // Preview only wording that would pass, since everyone can see this screen.
        var max = isMeme ? CAPTION_MAX : ROAST_MAX;
        var text = clean(fill(input.value, pick.target.name), max);
        var opts = {
          template: pick.template, targetName: pick.target.name, targetAvatar: pick.target.avatar,
          targetColor: pick.target.color, caption: allowed(text, pick.target, isMeme ? captions() : ROASTS, max + 20) ? text : '', fromName: player.name
        };
        if (pick.photo && typeof meme().drawAsync === 'function') meme().drawAsync(preview, Object.assign(opts, { photo: pick.photo })).catch(function () {});
        else if (isMeme) drawPreview(preview, opts);
      }, 160);
    }
    input.addEventListener('input', function () { pick.preset = null; refresh(); });
    node.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!input.value.trim()) { setText(message, isMeme ? 'Write a caption first' : 'Write a roast first'); input.focus(); return; }
      var problem = isMeme ? sendMeme(player, pick.target.id, input.value, pick.template, undefined, pick.photo || undefined) : sendRoast(player, pick.target.id, input.value, pick.photo || undefined, pick.template);
      if (problem) setText(message, problem); else closePicker();
    });
    node.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closePicker(); } });

    openPicker = pick;
    var panel = inGame() && panels[player.id];
    if (panel) panel.root.append(node);
    else { $('picker-dialog').replaceChildren(node); openDialog($('picker-dialog')); }
    refresh();
    // With several players on one keyboard, leave the text box alone until someone clicks it,
    // so everybody else's answer keys keep working.
    node.tabIndex = -1;
    var shared = inGame() && locals().length > 1, touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    (shared || touch ? node : input).focus({ preventScroll: true });
  }
  function shotButtons(p) {
    var row = el('div', 'p-shots');
    ['roast', 'meme'].forEach(function (kind) {
      var b = el('button', 'btn-shot', kind === 'roast' ? '🔥 Roast' : '🖼️ Meme');
      b.addEventListener('click', function () { showPicker(p, kind, b); });
      row.append(b);
    });
    return row;
  }

  // ---------------------------------------------------------------- panels
  function buildPanels() {
    var keep = openPicker, focused = keep && keep.node.contains(document.activeElement) ? document.activeElement : null;
    var caret = focused && focused.type === 'text' ? [focused.selectionStart, focused.selectionEnd] : null;
    Object.keys(panels).forEach(function (id) { panels[id].root.remove(); });
    panels = {};
    var stage = $('play'), n = players.length;
    var cols = n <= 1 ? 1 : n <= 4 ? 2 : 3, stacked = n > 2;
    stage.style.setProperty('--cols', cols);
    stage.dataset.count = n;
    stage.classList.toggle('stacked', stacked);
    players.forEach(function (p, i) {
      var ref = makePanel(p);
      ref.root.style.gridColumn = String(i % cols + 1);
      ref.root.style.gridRow = String(stacked ? (i < cols ? 1 : 3) : 2);
      panels[p.id] = ref;
      stage.append(ref.root);
    });
    var spare = $('spare');
    spare.hidden = !(stacked && n < cols * 2);
    spare.style.gridColumn = (n % cols + 1) + ' / -1';
    spare.style.gridRow = '3';
    if (keep && panels[keep.player.id]) panels[keep.player.id].root.append(keep.node);
    // Moving the picker drops focus; put it back so typing doesn't turn into answer keys.
    if (focused && focused.isConnected) {
      focused.focus({ preventScroll: true });
      if (caret) focused.setSelectionRange(caret[0], caret[1]);
    }
    $('standings').replaceChildren();
    redockSpotlight();
    updatePanels();
  }
  function makePanel(p) {
    var root = el('section', 'panel panel-' + p.kind), head = el('header', 'p-head');
    root.dataset.player = p.id;
    root.style.setProperty('--pc', p.color);
    var ref = { root: root, hit: el('div', 'p-hit') };
    ref.avatar = el('span', 'p-avatar');
    ref.name = el('h3', 'p-name');
    ref.rank = el('span', 'p-rank');
    ref.streak = el('span', 'p-streak');
    ref.score = el('span', 'p-score');
    var names = el('div', 'p-names'), sub = el('div', 'p-sub');
    sub.append(ref.rank, ref.streak);
    names.append(ref.name, sub);
    head.append(ref.avatar, names, ref.score);
    ref.state = el('p', 'p-state');
    ref.notice = el('p', 'p-notice');
    root.append(head, ref.state);
    if (p.kind === 'local') {
      var controls = el('div', 'p-controls');
      ref.answers = el('div', 'p-answers');
      ref.buttons = LETTERS.map(function (letter, i) {
        var b = el('button', 'p-answer');
        ref.answers.append(b);
        b.append(el('span', 'p-letter', letter), el('kbd', '', KEYS[p.localIndex][i]));
        b.addEventListener('click', function () { act(p, i); });
        return b;
      });
      ref.wager = el('div', 'p-wager');
      ref.slider = el('input');
      ref.slider.type = 'range';
      ref.slider.min = 0;
      ref.slider.setAttribute('aria-label', 'Wager for ' + p.name);
      ref.slider.addEventListener('input', function () { p.draft = Number(ref.slider.value); updatePanels(); });
      ref.lock = el('button', 'btn p-lock');
      ref.lock.addEventListener('click', function () { wager(p, p.draft); });
      ref.wager.append(ref.slider, ref.lock);
      controls.append(ref.answers, ref.wager, shotButtons(p));
      root.append(controls);
    }
    root.append(ref.notice, ref.hit);
    return ref;
  }
  var STAKES = [['Nothing', 0], ['Quarter', 0.25], ['Half', 0.5], ['All in', 1]];
  // The same four buttons and keys answer questions and set the wager.
  function act(p, i) {
    if (live()) return answer(p, i);
    if (phase !== 'finalWager' || paused || p.wager !== null) return;
    var amount = Math.round(p.score * STAKES[i][1]);
    if (p.staked === i && p.draft === amount) return wager(p, amount);
    p.staked = i;
    p.draft = amount;
    updatePanels();
  }
  function stateText(p) {
    if (!p.connected) return 'Reconnecting…';
    if (paused) return 'Paused';
    switch (phase) {
      case 'countdown': return p.kind === 'local' ? 'Your keys: ' + KEYS[p.localIndex].join(' ') : 'Watch your phone';
      case 'question': case 'finalQuestion': return p.choice === null ? 'Thinking…' : 'Locked in';
      case 'reveal':
        if (p.correct) return 'Correct! +' + points(p.gain);
        return p.choice === null ? 'No answer' : 'Wrong: picked ' + LETTERS[p.choice];
      case 'finalWager':
        if (p.wager !== null) return p.score > 0 ? 'Wager locked' : 'Nothing to wager';
        return p.kind === 'local' ? 'Wager ' + points(p.draft) + '. Everyone else, look away!' : 'Choosing a wager…';
      case 'finalReveal':
        if (!p.gain) return (p.correct ? 'Correct!' : p.choice === null ? 'No answer.' : 'Wrong!') + ' Nothing was at stake';
        return (p.correct ? 'Correct! +' : p.choice === null ? 'No answer. −' : 'Wrong! −') + points(Math.abs(p.gain));
    }
    return '';
  }
  function updatePanels() {
    if (!inGame()) return;
    var shown = phase === 'reveal' || phase === 'finalReveal';
    var scoring = players.some(function (p) { return p.score > 0; });
    players.forEach(function (p) {
      var r = panels[p.id];
      if (!r) return;
      setText(r.avatar, p.avatar);
      setText(r.name, p.name);
      setText(r.rank, scoring ? ordinal(rankOf(p)) : '');
      setText(r.streak, p.streak > 1 ? '🔥 x' + p.streak : '');
      r.streak.title = p.streak > 1 ? p.streak + ' correct in a row' : '';
      countUp(p, r.score);
      setText(r.state, stateText(p));
      setText(r.notice, p.kind === 'local' && p.notice ? p.notice : '');
      var c = r.root.classList;
      c.toggle('is-locked', (live() && p.choice !== null) || (phase === 'finalWager' && p.wager !== null));
      c.toggle('is-correct', shown && p.correct);
      c.toggle('is-wrong', shown && !p.correct);
      c.toggle('is-away', !p.connected);
      if (!r.answers) return;
      var wagering = phase === 'finalWager';
      r.answers.classList.toggle('p-stakes', wagering);
      r.wager.hidden = !wagering;
      r.buttons.forEach(function (b, i) {
        setText(b.firstChild, wagering ? STAKES[i][0] : LETTERS[i]);
        b.setAttribute('aria-label', p.name + ': ' + (wagering ? 'wager ' + STAKES[i][0].toLowerCase() : 'answer ' + LETTERS[i]));
        b.disabled = paused || !(live() ? p.choice === null : wagering && p.wager === null);
        // Which one was picked stays hidden until the reveal.
        b.classList.toggle('is-picked', shown ? p.choice === i : wagering && p.wager === null && p.staked === i && p.draft === Math.round(p.score * STAKES[i][1]));
        b.classList.toggle('is-answer', shown && current && current.answer === i);
      });
      r.slider.max = p.score;
      r.slider.step = 1;
      r.slider.value = p.wager !== null ? 0 : p.draft;
      r.slider.disabled = r.lock.disabled = paused || p.wager !== null;
      setText(r.lock, p.wager !== null ? 'Locked' : 'Lock wager');
    });
  }
  function countUp(p, node) {
    if (p.counting === p.score && node === p.scoreNode) return;
    var from = p.shown, to = p.score, start = performance.now();
    p.counting = to;
    p.scoreNode = node;
    if (from === to || calm()) { p.shown = to; return setText(node, points(to)); }
    setText(node, points(from));
    (function frame(now) {
      if (p.counting !== to || p.scoreNode !== node) return;
      var t = clamp((now - start) / 900, 0, 1);
      p.shown = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      setText(node, points(p.shown));
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  // ---------------------------------------------------------------- question band
  function renderTimer(secs) {
    var t = $('timer');
    setText(t, secs);
    t.classList.toggle('is-low', secs <= 5 && phase !== 'countdown');
    if (phase === 'countdown') setText($('q-text'), 'Starting in ' + secs);
  }
  function renderBand() {
    if (!inGame()) return;
    var isFinal = phase.indexOf('final') === 0, info = themeInfo() || { emoji: '', name: '' };
    var shown = phase === 'reveal' || phase === 'finalReveal', ask = live() || shown;
    var timed = live() || phase === 'finalWager' || phase === 'countdown';
    setText($('q-category'), info.emoji + ' ' + info.name);
    setText($('q-count'), isFinal ? 'Final round' : phase === 'countdown' ? ROUNDS + ' questions and a final' : 'Question ' + round + ' of ' + ROUNDS);
    $('timer').hidden = !timed;
    $('fuse').classList.toggle('is-out', !timed);
    var choices = $('q-choices'), noteBox = $('q-note');
    choices.hidden = !ask || paused;
    noteBox.hidden = !(phase === 'finalWager' || phase === 'countdown' || paused);
    if (paused) {
      setText($('q-text'), 'Paused');
      setText(noteBox, 'The question comes back when you resume.');
      return;
    }
    if (timed) renderTimer(Math.max(0, Math.ceil((phaseEnd - Date.now()) / 1000)));
    if (phase === 'countdown') setText(noteBox, 'Faster answers score more. Consecutive right answers build a streak.');
    if (phase === 'finalWager') {
      setText($('q-text'), 'One hard question left. How much will you risk?');
      setText(noteBox, 'Get it right and you win your wager. Get it wrong and you lose it.' + (locals().length ? ' On this screen, press the same key twice to lock.' : ''));
    }
    if (ask && current) {
      setText($('q-text'), current.q);
      choices.replaceChildren.apply(choices, current.choices.map(function (text, i) {
        var li = el('li', 'choice');
        li.append(el('span', 'choice-letter', LETTERS[i]), el('span', 'choice-text', text));
        if (shown) {
          li.classList.add(i === current.answer ? 'is-answer' : 'is-other');
          var who = el('span', 'choice-who');
          players.forEach(function (p) {
            if (p.choice !== i) return;
            var a = el('span', '', p.avatar);
            a.title = p.name;
            who.append(a);
          });
          li.append(who);
        }
        return li;
      }));
    }
  }
  // Chips slide to their new place when the order changes.
  function renderStandings() {
    if (!inGame()) return;
    var box = $('standings'), before = {};
    Array.from(box.children).forEach(function (n) { before[n.dataset.player] = n.getBoundingClientRect().left; });
    byScore().forEach(function (p) {
      var li = Array.from(box.children).find(function (n) { return n.dataset.player === p.id; });
      if (!li) {
        li = el('li', 'standing');
        li.dataset.player = p.id;
        li.append(el('span', 'standing-who'), el('b'));
      }
      li.style.setProperty('--pc', p.color);
      setText(li.firstChild, p.avatar + ' ' + p.name);
      setText(li.lastChild, points(p.score));
      box.append(li);
    });
    Array.from(box.children).forEach(function (n) {
      if (!byId(n.dataset.player)) return n.remove();
      var was = before[n.dataset.player], move = was === undefined ? 0 : was - n.getBoundingClientRect().left;
      if (Math.abs(move) > 2 && n.animate && !calm()) {
        n.animate([{ transform: 'translateX(' + move + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
      }
    });
  }

  // ---------------------------------------------------------------- lobby
  var localAvatar = 0;
  function renderLobby() {
    if (phase !== 'lobby') return;
    var seats = $('seats');
    seats.replaceChildren.apply(seats, players.map(function (p) {
      var li = el('li', 'seat' + (p.connected ? '' : ' is-away'));
      li.style.setProperty('--pc', p.color);
      var names = el('div', 'seat-names');
      names.append(el('b', '', p.name), el('span', '', !p.connected ? 'Reconnecting…' : p.kind === 'local' ? 'Keys ' + KEYS[p.localIndex].join(' ') : 'On phone'));
      li.append(el('span', 'seat-avatar', p.avatar), names);
      if (p.kind === 'local') li.append(shotButtons(p));
      var x = el('button', 'seat-remove', '✕');
      x.setAttribute('aria-label', 'Remove ' + p.name);
      x.addEventListener('click', function () { removePlayer(p); });
      li.append(x);
      return li;
    }));
    for (var n = players.length; n < split; n++) {
      var open = el('li', 'seat seat-open', 'Seat ' + (n + 1) + ' is open');
      seats.append(open);
    }
    var counts = $('split-picker');
    if (!counts.children.length) {
      for (var c = MIN_SPLIT; c <= MAX_PLAYERS; c++) {
        var b = el('button', 'split', c);
        b.setAttribute('aria-label', c + ' players');
        b.addEventListener('click', function () { split = Number(this.textContent); play('lock'); renderLobby(); });
        counts.append(b);
      }
    }
    Array.from(counts.children).forEach(function (b) {
      var size = Number(b.textContent);
      b.setAttribute('aria-pressed', String(size === split));
      b.disabled = size < players.length;
    });
    $('lobby').dataset.split = split;
    var full = players.length >= split, wasAdding = $('add-local').contains(document.activeElement);
    $('add-local').hidden = full;
    setText($('seats-note'), !full ? '' : split < MAX_PLAYERS ? (split === 2 ? 'Both' : 'All ' + split) + ' seats are taken. Raise the player count to add more.' : 'The room is full.');
    $('local-name').placeholder = 'Player ' + (players.length + 1);
    setText($('local-avatar'), avatars()[localAvatar % avatars().length]);
    var ready = players.filter(function (p) { return p.connected; }).length;
    $('btn-start').disabled = !ready;
    if (full && wasAdding) $('btn-start').focus({ preventScroll: true });
    setText($('start-hint'), !ready ? 'Join by phone or add a player here to start.' : ready === 1 ? 'You can play solo, but roasting takes two.' : '');
  }

  // ---------------------------------------------------------------- results
  function renderEnd() {
    var order = byScore(), top = order[0] ? order[0].score : 0;
    var winners = order.filter(function (p) { return p.score === top; });
    var names = winners.map(function (p) { return p.name; });
    setText($('end-title'), !top ? (order.length > 1 ? 'Nobody scored. Nobody wins.' : 'Zero points. Try again?') : winners.length === 1 ? names[0] + ' wins!' :
      'It’s a tie: ' + names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]);
    $('podium').replaceChildren.apply($('podium'), order.map(function (p) {
      var rank = rankOf(p), col = el('section', 'podium-col' + (top > 0 && rank === 1 ? ' is-winner' : ''));
      col.style.setProperty('--pc', p.color);
      col.style.setProperty('--h', top > 0 ? 0.45 + 0.55 * p.score / top : 0.45);
      var fillBox = el('div', 'podium-fill');
      fillBox.append(el('span', 'podium-crown', top > 0 && rank === 1 ? '👑' : ''), el('span', 'podium-avatar', p.avatar), el('h3', 'podium-name', p.name),
        el('span', 'podium-score', points(p.score)), el('span', 'podium-rank', ordinal(rank)));
      if (p.kind === 'local') fillBox.append(shotButtons(p));
      col.append(fillBox);
      return col;
    }));
    fillLog($('end-log-list'));
    renderRematch();
  }
  function renderRematch() {
    var names = players.filter(function (p) { return p.wantsRematch; }).map(function (p) { return p.name; });
    setText($('rematch-requests'), names.length ? names.join(', ') + (names.length === 1 ? ' wants' : ' want') + ' a rematch' : '');
  }

  // ---------------------------------------------------------------- confetti
  var confettiFrame = 0;
  function stopConfetti() {
    cancelAnimationFrame(confettiFrame);
    var c = $('confetti');
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
    c.classList.remove('on');
  }
  function startConfetti() {
    stopConfetti();
    if (calm()) return;
    var c = $('confetti'), g = c.getContext('2d'), dpr = clamp(window.devicePixelRatio || 1, 1, 3);
    var w = innerWidth, h = innerHeight, start = performance.now(), last = start;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    c.classList.add('on');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var winner = byScore()[0], tints = [winner ? winner.color : COLORS[0], '#ffc21f', '#ffffff', '#2b0b3f'];
    var bits = Array.from({ length: 170 }, function (_, i) {
      return { x: Math.random() * w, y: -Math.random() * h, s: 7 + Math.random() * 10, v: 130 + Math.random() * 190, a: Math.random() * 6, r: 2 + Math.random() * 5, c: tints[i % tints.length] };
    });
    (function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000), age = now - start;
      last = now;
      g.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        b.y += b.v * dt;
        b.a += b.r * dt;
        if (b.y > h + 20 && age < 4500) { b.y = -20; b.x = Math.random() * w; }
        g.save();
        g.translate(b.x + Math.sin(b.a) * 16, b.y);
        g.rotate(b.a);
        g.scale(1, Math.cos(b.a * 1.4));
        g.fillStyle = b.c;
        g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66);
        g.restore();
      });
      if (age < 9000) confettiFrame = requestAnimationFrame(frame); else stopConfetti();
    })(start);
  }

  // ---------------------------------------------------------------- screen
  var toastTimer = 0;
  function toast(text) {
    var t = $('toast');
    setText(t, text);
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 3600);
  }
  function showScreen(name) {
    $('shared-screen').dataset.screen = name;
    ['lobby', 'play', 'end'].forEach(function (s) { $(s).hidden = s !== name; });
    $('btn-pause').hidden = $('btn-next').hidden = name !== 'play';
    window.scrollTo(0, 0);
  }
  function refreshAll() {
    // Phones can always join up to the limit, so the seat count grows with them.
    split = clamp(Math.max(split, players.length), MIN_SPLIT, MAX_PLAYERS);
    renderLobby();
    renderThemes();
    updatePanels();
    renderStandings();
    renderLogs();
    pushViews();
  }

  function wire() {
    var audio = window.GameAudio;
    ['pointerdown', 'keydown'].forEach(function (type) {
      document.addEventListener(type, function () { if (audio && audio.unlock) audio.unlock(); }, { passive: true });
    });
    $('btn-start').addEventListener('click', startGame);
    $('btn-rematch').addEventListener('click', startGame);
    $('btn-lobby').addEventListener('click', toLobby);
    $('btn-pause').addEventListener('click', function () { setPaused(!paused); });
    $('btn-next').addEventListener('click', function () { if (paused) setPaused(false); advance(); });
    $('btn-log').addEventListener('click', openLog);
    ['log-dialog', 'lightbox'].forEach(function (id) {
      $(id).addEventListener('close', function () {
        if (pausedBy === id) { pausedBy = null; setPaused(false); }
      });
    });
    $('picker-dialog').addEventListener('close', function () { if (openPicker && !inGame()) closePicker(); });
    document.querySelectorAll('dialog').forEach(function (d) {
      d.addEventListener('click', function (e) {
        if (e.target === d || (e.target.closest && e.target.closest('[data-close]'))) closeDialog(d);
      });
    });
    function toggle(id, method, prop, on, off) {
      var b = $(id);
      function paint() {
        var active = !!(audio && audio[prop]);
        b.setAttribute('aria-pressed', String(active));
        setText(b, active ? on : off);
      }
      b.addEventListener('click', function () { if (audio && audio[method]) audio[method](); paint(); });
      paint();
    }
    toggle('btn-sound', 'toggleSound', 'soundOn', '🔊 Sound', '🔇 Sound off');
    toggle('btn-music', 'toggleMusic', 'musicOn', '🎵 Music', '🔕 Music off');
    if (!document.documentElement.requestFullscreen) $('btn-full').hidden = true;
    $('btn-full').addEventListener('click', function () {
      var done = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (done && done.catch) done.catch(function () { toast('Full screen isn’t available here.'); });
    });
    $('local-avatar').addEventListener('click', function () { localAvatar++; renderLobby(); });
    $('add-local').addEventListener('submit', function (e) {
      e.preventDefault();
      addLocal($('local-name').value, avatars()[localAvatar % avatars().length]);
      localAvatar++;
      $('local-name').value = '';
      renderLobby();
    });
    document.addEventListener('keydown', function (e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !inGame()) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range') return;
      if (document.querySelector('dialog[open]')) return;
      // Letters follow the printed key; digits follow position, for layouts that shift them.
      var digit = /^Digit(\d)$/.exec(e.code || ''), key = digit ? digit[1] : String(e.key).toUpperCase();
      locals().some(function (p) {
        var i = KEYS[p.localIndex].indexOf(key);
        if (i < 0) return false;
        e.preventDefault();
        act(p, i);
        return true;
      });
    });
    setInterval(loop, 100);
  }

  function bootGame() {
    $('controller-root').hidden = true;
    $('shared-screen').hidden = false;
    wire();
    showScreen('lobby');
    refreshAll();
    mood('lobby');
    if (!window.PhoneBridge) return openRoom();
    Promise.resolve(window.PeerReady).then(openRoom, openRoom);
  }
  function bootController(mode) {
    var root = $('controller-root');
    $('shared-screen').remove();
    root.hidden = false;
    document.documentElement.classList.add('is-controller');
    if (!window.MemeMaker) {
      window.MemeMaker = {
        avatars: FALLBACK_AVATARS, templates: FALLBACK_TEMPLATES, presets: FALLBACK_CAPTIONS, draw: simpleMeme,
        toDataURL: function (options) {
          var c = document.createElement('canvas');
          simpleMeme(c, options);
          return Promise.resolve(c.toDataURL('image/jpeg', 0.85));
        }
      };
    }
    Promise.resolve(window.PeerReady).then(function () {
      window.PhoneBridge.mountController(root, mode.roomCode);
    }).catch(function () {
      root.textContent = 'The phone controller couldn’t start. Refresh this page, or play on the shared screen.';
    });
  }
  function boot() {
    var mode = { active: false };
    try { if (window.PhoneBridge && PhoneBridge.isControllerMode) mode = PhoneBridge.isControllerMode() || mode; } catch (e) { /* treat as shared screen */ }
    // A phone link must never turn into a second shared screen, even if the phone script failed to load.
    if (mode.active || /[?&#]controller(=|&|$)/.test(location.search + location.hash)) bootController(mode); else bootGame();
  }

  window.RoastRoyale = {
    isClean: Filter.ok, isNameOk: Filter.nameOk, roasts: ROASTS,
    get state() {
      return { phase: phase, round: round, theme: theme, paused: paused, log: log.map(publicLog), room: phone && phone.roomCode,
        players: players.map(function (p) { return { id: p.id, name: p.name, kind: p.kind, score: p.score, streak: p.streak, connected: p.connected }; }) };
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
