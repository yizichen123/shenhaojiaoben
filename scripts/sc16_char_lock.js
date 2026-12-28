// sc16_char_lock.js — 万界神豪 · 角色外貌/服装锁定必调用全链路引擎（酒馆助手脚本）
// 职责：
//   1. 以 worldbooks/character_locks.json 为唯一权威词库（SSOT），支持双镜像 CDN 与离线兜底；
//   2. 非破坏性向智绘姬 (st-chatu8) 注册 [万界锁定] 命名空间角色预设与经典服装预设（不覆盖玩家原有预设）；
//   3. 在 MESSAGE_RECEIVED / MESSAGE_UPDATED 拦截 image###...###（含单人与分角色多人模式），
//      严格执行「外貌强锁 + 换装/NSFW 服装智能让位」并带入对应防漂移负向词；
//   4. 暴露 window.__shnCharLocks 供卡内小手机 (phone/index.js) 直接复用。
(function (root) {
  'use strict';

  var VERSION = '1.2.0';
  var RUNTIME_KEY = '__shnCharLockRuntime';
  var BRIDGE_KEY = '__shnCharLocks';
  var PREFIX = '[万界锁定]';
  var LOCK_PACK_VERSION = 'v2.0.2';
  var PROMPT_GUARD_ID = 'shn_char_lock_fm_guard_v1';
  var LOCK_CDN_URLS = [
    'https://gcore.jsdelivr.net/gh/yizichen123/shenhaojiaoben@' + LOCK_PACK_VERSION + '/worldbooks/character_locks.json',
    'https://testingcf.jsdelivr.net/gh/yizichen123/shenhaojiaoben@' + LOCK_PACK_VERSION + '/worldbooks/character_locks.json'
  ];

  // 内置最新定稿兜底（与 character_locks.json 同步），断网或未发版前亦可零配置运行
  var FALLBACK_REGISTRY = {
    "schemaVersion": 1,
    "updatedAt": "2026-12-28T09:55:00.000Z",
    "globalRules": {
      "outfitOverridePattern": "\\b(swimsuit|bikini|one-piece swimsuit|pajamas|nightgown|lingerie|underwear|bra|panties|maid|maid headdress|school uniform|serafuku|kimono|yukata|cheongsam|qipao|hoodie|t-shirt|jeans|shorts|sweater|wedding dress|bunny girl|sportswear|gym uniform|bathrobe|towel|casual clothes|tracksuit|bikini armor|apron|office lady|suit|coat|jacket|hanfu|sundress|evening gown|slipped off|half-open|partially undressed|unbuttoned|unfastened|pulled down|disheveled clothes|exposing her bare|bare collarbone and shoulders|strap slipping)\\b|\\bslipping\\s+(?:off|(?:[a-z-]+\\s+){0,6}(?:bustier|dress|gown|robe|tunic|corset|strap|sleeves?|clothes|top|skirt|shoulder))\\b|\\bloosened\\s+(?:[a-z-]+\\s+){0,3}(?:robe|gown|dress|clothes|tunic|bodice|collar|shirt|corset|bustier)\\b",
      "nsfwPattern": "\\b(nude|naked|completely nude|topless|bottomless|no clothes|undressed|undressing|bare breasts|nipples|pussy|vaginal|anal|sex|paizuri|fellatio|cunnilingus|blowjob|handjob|footjob|cowgirl|doggystyle|missionary|spread legs|penetration|nsfw|cum|creampie|ahegao)\\b"
    },
    "characters": {
      "ning_rongrong": {
        "id": "ning_rongrong",
        "nameCN": "宁荣荣",
        "nameEN": "ning rongrong",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·宁荣荣",
        "lockedVersion": "v2",
        "aliases": [
          "宁荣荣",
          "荣荣",
          "ning rongrong",
          "ning_rongrong"
        ],
        "appearance": {
          "core": "ning rongrong, douluo dalu, {dark brown hair, glossy silvery sheen on hair, metallic silver-grey hair highlights}, very long straight waist-length hair, clean center part, parted sweeping curtain bangs, thin straight sidelocks, {delicate silver filigree curved tiara headband with sky-blue center diamond connecting to symmetrical silver-blue butterfly hairpins above both ears}, {two long thin tight braids hanging down behind back spaced wide apart behind left and right shoulders with tiny cyan bead tips}, clear pale aqua-blue crystal eyes, fair porcelain skin, delicate oval face, glossy peach-coral lips, delicate glossy sheer pale-pink natural nails",
          "body": "graceful slender figure, medium perky breasts, narrow waist, very long slender legs",
          "negative": "light brown hair, blonde hair, golden hair, pure jet black hair, twin tails, braids over shoulder, front braids, braids on chest, chest braids"
        },
        "defaultOutfit": {
          "name": "天青广袖礼裙",
          "upper": "{sky pale cyan-blue silk brocade high-low fantasy dress, tonal floral jacquard}, {tall open-front sheer silver-white pleated lace stand collar}, {large ornate vertical silver filigree diamond chest brooch medallion inlaid with sky-blue diamond crystal and hanging blue teardrop gems}, narrow sheer pale-cyan center bodice inset, {symmetrical full-length wide flared bell sleeves with sheer pleated ice-white ruffled lace inner cuffs}, {wide silver-embroidered teal-blue waist sash with short pleated ice-white lace ruffle beneath}",
          "lower": "{closed-front high-low swallowtail skirt, smooth arched knee-length front hem covering thighs and curving down to flowing lower-calf back hem, delicate embroidered silver-blue scalloped lace border hem}, {{pale ice-blue sheer lace ankle socks, pointed triangular V-peak scalloped lace top cuffs, intricate ice-blue diamond lattice pattern on socks}}, {{dark grey-brown charcoal leather slip-on low ankle booties, full-coverage closed leather vamp covering entire instep up to ankle bone, seamless flat ankle collar, subtle dark embossed diamond relief down center shoe vamp, chunky dark charcoal block heels}}",
          "negative": "asymmetric sleeves, off-shoulder, bare shoulder, detached sleeves, sleeveless, mini skirt, short uniform skirt, diagonal shoulder sash, sailor collar, big waist bow, floor-length gown, front slit, center slit, open front skirt, high-cut bodysuit, leotard, crotchless, detached feathers on hem, barefoot, bare ankles, no socks, thighhighs, knee-highs, pantyhose, tall boots, calf boots, knee boots, combat boots, chunky platform boots, lace-up boots, boot laces, shoe straps, mary janes, low-cut pumps, shallow pumps, visible instep, bare instep, plain white socks, plain socks, ribbed cotton socks, silver chain on socks, reddish-brown shoes, brown pumps, stiletto heels, red heels, open-top pumps"
        }
      },
      "bibi_dong": {
        "id": "bibi_dong",
        "nameCN": "比比东",
        "nameEN": "bibi dong",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·比比东",
        "lockedVersion": "v4",
        "aliases": [
          "比比东",
          "教皇比比东",
          "教皇冕下",
          "bibi dong",
          "bibi_dong"
        ],
        "appearance": {
          "core": "bibi dong, douluo dalu, mature icy empress woman, {purple-tinted rose-gold hair, soft lilac-lavender rose-gold hair with luminous metallic pink-gold and pale violet sheen}, {long hair elegantly tied up in a regal updo bun, voluminous pinned-up long hair, center-parted softly wavy face-framing curtain bangs with delicate long wispy sidelocks}, {deep burgundy-amber crimson-brown eyes, sharp piercing aloof gaze, smoky burgundy eyeshadow, dark winged eyeliner}, {icy cold queen expression, stern authoritative noble aura, slightly raised chin, aristocratic composure}, fair porcelain skin, sculpted sharp oval face, glossy rose-crimson lips, long glossy dark plum-purple nail polish",
          "body": "tall slender model-like mature woman, {slim narrow hips, very slender long straight legs, thin graceful thighs, toned slim calves}, narrow slender waist, shapely balanced breasts, regal elongated silhouette",
          "negative": "short hair, bob cut, pixie cut, dark brown hair, chestnut brown hair, black hair, pure yellow blonde hair, neon magenta hair, loose hanging hair covering chest, twin tails, braided hair, blunt bangs, childish face, loli, cute cheerful smile, shy expression, timid look, submissive expression, dreamy sleepy eyes, blue eyes, green eyes, thick thighs, wide hips, huge hips, plump thighs, chubby legs, thick legs, large ass, heavy bottom, pear-shaped body, voluptuous hips"
        },
        "defaultOutfit": {
          "name": "银紫羽翼教皇礼服",
          "upper": "{tall sculpted silver-white metallic papal mitre crown with crescent twin-peak notched top and vivid purple diamond gems along brow rim}, {tall open-front sculpted silver metallic stand collar with purple oval gems at base}, {delicate double silver chain necklace with three dangling purple teardrop crystal pendants on bare collarbone}, {sharp layered silver metallic feathered wing pauldrons}, {fitted pale lavender-lilac satin bodice with deep sweetheart V-neckline and silver filigree platinum corset waist armor inlaid with central vertical purple diamond crystal and purple lotus waist relief, delicate silver bead waist chains}, {small shoulder cutouts with purple diamond upper-arm bands, flowing pale lilac-silver pleated sheer wide bell sleeves tapering into long pointed feather-like cuffs}",
          "lower": "{flared structured silver-platinum A-line hip peplum panels flaring gracefully outward from waist over hips, loose draped layered pale lavender-lilac silk short V-hem overskirt falling smoothly over upper thighs with soft natural folds}, {dramatic floor-length sweeping rear train cape with silver-lilac outer and deep dark plum-purple inner lining}, {glossy sheer pale lavender-lilac full-length pantyhose tights}, {symmetrical silver filigree diamond knee ornaments inlaid with vivid purple diamond crystals, delicate vertical silver beaded chain running straight down front center of both shins to ankles}, {dark plum-brown pointed-toe high heels with silver crossover instep and ankle straps inlaid with vivid purple diamond crystal at front ankle}",
          "negative": "modern clothes, casual clothes, pants, trousers, jeans, flat shoes, boots, bare legs, bare skin legs, no pantyhose, black stockings, white stockings, fishnets, plain floor-length front skirt, long front skirt hiding legs, sleeveless, short sleeves, simple round collar, golden yellow armor, red dress, blue dress, skintight hips, tight leotard, bodysuit, high-cut leotard, tight stretched fabric over pelvis, crotch flap"
        }
      },
      "qian_renxue": {
        "id": "qian_renxue",
        "nameCN": "千仞雪",
        "nameEN": "qian renxue",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·千仞雪",
        "lockedVersion": "v1",
        "aliases": [
          "千仞雪",
          "仞雪",
          "天使神千仞雪",
          "qian renxue",
          "qian_renxue"
        ],
        "excludePattern": "(雪清河|天斗太子|清河太子|太子殿下|太子常服|东宫太子|伪装太子|男装千仞雪|xue\\s*qinghe|xue_qinghe|crown\\s*prince|male\\s*disguise|disguised\\s+as\\s+(?:a\\s+)?(?:man|male|prince))",
        "appearance": {
          "core": "qian renxue, douluo dalu, regal cold young woman, {luminous pale champagne-blonde hair, soft creamy platinum-gold hair, very long straight waist-length flowing hair}, {clean center part without blunt bangs, long sleek straight face-framing sidelocks cascading past collarbones}, {vivid sapphire-blue crystal eyes, deep royal blue eyes, sharp piercing noble gaze}, straight sculpted brows, {proud aloof divine beauty, cold haughty expression, aristocratic composure}, fair porcelain skin, sculpted oval V-line face, glossy coral-red lips, delicate sheer pearl-champagne glossy nails",
          "body": "tall slender model-like young woman, {slim narrow hips, very slender long straight legs, thin graceful thighs}, narrow slender waist, shapely full lifted breasts, regal athletic silhouette",
          "negative": "orange hair, bright yellow hair, dark brown hair, black hair, silver-grey hair, pink hair, purple hair, short hair, bob cut, twin tails, blunt bangs, red eyes, brown eyes, green eyes, childish face, loli, shy expression, timid look, cute cheerful smile, thick thighs, wide hips, huge hips, plump thighs, chubby legs, large ass, heavy bottom"
        },
        "defaultOutfit": {
          "name": "白紫金六翼天使圣裙",
          "upper": "{delicate warm-gold winged branch circlet crown curving around temples, ornate golden winged diamond forehead ornament centered between brows}, {sculpted warm-gold winged choker collar over pale lavender feather-edge neckband with twin pale-lilac trailing front ribbons}, {strapless bare-shoulder pearl-white and pale-lavender feathered petal bustier with ornate gilded gold filigree wing bodice armor, subtle triangular side waist cutouts revealing bare waist skin}, {detached sheer pale pearl-lavender fitted long sleeves starting from upper arms with white-lavender feathered upper-arm bracers and ornate gold filigree trim}",
          "lower": "{flared gilded gold and pearl-lavender feathered hip armor plates, elongated V-pointed pale pearl-lavender front skirt panel with vertical gold filigree trim ending at mid-thigh, high side slits exposing bare slender upper thighs}, {flowing sheer pale lavender-white swallowtail rear skirt train with gold filigree borders and dramatic curved cutout tails}, {over-the-knee thigh-high armored heeled boots, pointed V-cut white-lavender and gold thigh cuff, sculpted gold teardrop knee guards, sleek metallic bronze-gold greave shin armor with central pale-lavender stripe, metallic bronze-gold pointed-toe high heels}",
          "negative": "modern clothes, casual clothes, pants, trousers, jeans, sneakers, flat shoes, sandals, barefoot, bare legs below knees, white socks, black stockings, pantyhose, shoulder straps, covered shoulders, high collar covering collarbone, floor-length front skirt hiding legs, plain white dress, red dress, blue dress, dark black armor"
        }
      },
      "xiao_wu": {
        "id": "xiao_wu",
        "nameCN": "小舞",
        "nameEN": "xiao wu",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·小舞",
        "lockedVersion": "v3 (少女期)",
        "aliases": [
          "小舞",
          "小舞姐",
          "少女小舞",
          "xiao wu",
          "xiao_wu"
        ],
        "appearance": {
          "core": "xiao wu, douluo dalu, lively petite young maiden, {dark smoky ash-brown hair, deep charcoal-brown hair}, {one very long thick single scorpion French braid hanging straight down back past hips decorated with five tiny coral-pink five-petal flower hair ornaments spaced evenly down the braid}, soft wispy parted air bangs across forehead, delicate cheek-framing side locks, {pair of upright slender fluffy pale-pink and white rabbit ears on top of head with tiny pink-gold rings}, {bright rosy-crimson pink eyes, vivid rose-red eyes}, fair porcelain skin, sweet delicate oval face, light rosy blush, soft pink lips, lively confident expression, clean glossy pastel-pink natural nails",
          "body": "petite slender youthful martial figure, {slim narrow waist, narrow hips, very long thin slender straight legs, thin graceful thighs}, small modest chest",
          "negative": "blonde hair, bright pink hair, purple hair, pure jet black hair, short hair, twin tails, loose long hair, hair down, braid in front, braid over shoulder, mature woman, huge breasts, large breasts, thick thighs, wide hips, huge hips, chubby legs, blue eyes, green eyes, yellow eyes, fox ears, cat ears"
        },
        "defaultOutfit": {
          "name": "少女期粉红飞袖短裙套装",
          "upper": "{crisp white halter neckband with bright gold five-pointed star clasp and pale lilac-pink pleated ribbon tie, sheer translucent white mesh sweetheart yoke with delicate white lace V-border and vivid rose-pink heart emblem in center}, {crisp white feathered-petal wing cap sleeves with pale pink inner edge, bare slender arms, white lace ruffled wrist cuffs}, {fitted rich warm rose-pink matte floral-lace silk corset bodice with delicate pale blush-pink floral embroidery down center front, darker mauve-pink V-pointed lower hem trim, subtle triangular side waist cutouts}",
          "lower": "{narrow muted mauve-purple horizontal waistband with dark bronze hollow heart buckle at center, diagonal dark chocolate-brown textured leather hip belt with two bright orange mini carrot charms and pale baby-pink round bunny-face pouch bag with little rabbit ears on right hip}, {flared rich warm rose-pink matte floral-lace mini skater skirt with delicate pale blush-white floral lace border embroidery along lower hem and crisp white lace ruffle underskirt peeking beneath}, {pale lilac-pink glossy vertical-ribbed thigh-high stockings with scalloped pink lace tops and thin gold thigh garter bands with short pink garter straps}, {glossy pastel-pink rounded-toe chunky block-heel Mary Jane pumps with pink ribbon bows on front instep}",
          "negative": "long dress, floor-length gown, long sleeves, puffy sleeves, black dress, blue dress, red dress, pants, trousers, jeans, bare legs, no stockings, black stockings, white stockings, fishnets, knee-high boots, ankle boots, combat boots, stiletto heels, flat sneakers, barefoot, washed-out pale white-pink dress, overly pale faded skirt, chunky knitted sweater mesh, shiny plastic fabric, printed cherry blossom pattern"
        }
      },
      "hu_liena": {
        "id": "hu_liena",
        "nameCN": "胡列娜",
        "nameEN": "hu liena",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·胡列娜",
        "lockedVersion": "v1",
        "aliases": [
          "胡列娜",
          "娜娜",
          "圣女胡列娜",
          "hu liena",
          "hu_liena"
        ],
        "appearance": {
          "core": "hu liena, douluo dalu, charismatic alluring young woman, {warm peach-apricot honey blonde hair, light strawberry-champagne blonde hair}, {sleek layered chin-to-shoulder length bob haircut with soft inward-curled ends, side-parted sweeping bangs framing cheeks}, {small sculpted dark-silver metallic wing hairpin clipped above right temple}, {sharp alluring warm amber-hazel fox-like eyes, light golden-brown eyes, subtle rose-brown eyeshadow, sharp winged eyeliner}, arched proud eyebrows, {confident seductive warrior-maiden aura, aloof proud expression}, fair porcelain skin, refined oval face, glossy rose-pink lips, glossy dark rose-crimson nail polish",
          "body": "tall slender athletic young woman, {slim narrow hips, very slender long straight legs, thin graceful thighs}, narrow slender waist, shapely lifted breasts, agile elegant silhouette",
          "negative": "long hair, waist-length hair, ponytail, twin tails, braided hair, blunt bangs, bright red hair, orange hair, dark brown hair, black hair, silver hair, purple hair, blue eyes, green eyes, red eyes, childish face, loli, shy timid expression, thick thighs, wide hips, huge hips, chubby legs, large ass, heavy bottom, animal ears, fox ears, fox tail"
        },
        "defaultOutfit": {
          "name": "武魂殿圣女银白金不对称战衣",
          "upper": "{fitted dark-silver and gold small stand collar with horizontal keyhole upper-chest cleavage cutout below collar}, {short flared warm champagne-beige shoulder capelet with sharp dark-silver and gold metallic shoulder armor}, {fitted pearl-ivory white and warm champagne-beige long-sleeve battle tunic with raised gold scrollwork filigree seams, sculpted dark-silver and gold swirling metallic breastplate on right bust and pearl-white gold-trimmed left bust}, {fitted white long sleeves with sleek silver-and-gold metallic wrist bracers}",
          "lower": "{asymmetric warm champagne-beige gold-trimmed mini overskirt with high right-side slit exposing bare slender right upper thigh and longer pointed left front flap over grey-silver fitted undershorts}, {asymmetric legwear: sleek metallic silver-and-gold armored thigh-high pointed-toe stiletto boot on right leg, full-length fitted silver-grey filigree patterned leg stocking covering entire left leg paired with silver-and-gold pointed-toe stiletto heel}",
          "negative": "modern clothes, casual clothes, pants, trousers, jeans, long floor-length skirt, symmetrical skirt, black dress, red dress, blue dress, pink dress, flat shoes, sneakers, barefoot, white socks, black stockings, fishnets, sleeveless, off-shoulder, bare shoulders"
        }
      },
      "zhu_zhuqing": {
        "id": "zhu_zhuqing",
        "nameCN": "朱竹清",
        "nameEN": "zhu zhuqing",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·朱竹清",
        "lockedVersion": "v1",
        "aliases": [
          "朱竹清",
          "竹清",
          "幽冥灵猫朱竹清",
          "zhu zhuqing",
          "zhu_zhuqing"
        ],
        "appearance": {
          "core": "zhu zhuqing, douluo dalu, cold alluring agile young woman, {long dark charcoal-black hair with distinct cool silver-ash grey face-framing streaks and highlights, flowing waist-length straight hair}, {twin small cat-ear-shaped hair buns formed from hair on top sides of head wrapped with delicate dark-silver filigree hair rings}, {clean center part without blunt bangs, thin wispy face-framing sidelocks with silvery-ash streaks}, {tiny delicate pale red-gold five-petal floral mark on center of forehead}, {vivid cold amethyst-violet crystal eyes, sharp aloof almond gaze}, fine dark eyebrows, {icy stoic silent assassin aura, cool composed expression}, fair porcelain skin, sculpted oval face, soft coral-rose lips, glossy jet-black nail polish",
          "body": "tall slender agile young woman, {full shapely breasts, very narrow slender waist, slim narrow hips, very long thin slender straight legs, toned slim thighs}, sleek athletic silhouette",
          "negative": "blonde hair, brown hair, red hair, purple hair, pink hair, short hair, bob cut, ponytail, twin tails, blunt bangs, real animal ears, furry cat ears, fluffy cat ears, rabbit ears, fox ears, blue eyes, green eyes, red eyes, brown eyes, childish face, loli, cheerful wide smile, shy expression, thick thighs, wide hips, huge hips, plump thighs, chubby legs, large ass, heavy bottom, cat tail"
        },
        "defaultOutfit": {
          "name": "幽冥灵猫黑紫亮皮战衣",
          "upper": "{glossy black leather high stand collar inlaid with vivid purple diamond gem at throat above black-silver filigree triangular cutout ornament hanging inside large upper-chest keyhole cutout window}, {fitted glossy black leather sweetheart bustier with vivid purple diamond gem at center cleavage, dark-silver embossed scrollwork trim along shoulder straps, sharp serrated sawtooth edges along bare shoulder armholes}, {detached glossy black leather fitted long arm sleeves with teardrop upper-arm cutouts, dark-silver filigree trim, pointed fingerless cuff extensions}, {sculpted glossy black leather corset waist with raised dark-silver Gothic filigree swirl embroidery and sharp V-pointed front hem}",
          "lower": "{fitted glossy black leather asymmetric wrap mini skirt with dark-silver piped diagonal overlap hem and high right-hip slit exposing hint of bare upper thigh}, {sleek glossy black leather thigh-high fitted boots and leggings with embossed dark-silver Gothic filigree scroll patterns on upper thighs and knees, seamless skin-tight glossy black leather down calves to pointed-toe high-heeled boots}",
          "negative": "modern clothes, casual clothes, white dress, pink dress, blue dress, red dress, long floor-length skirt, puffy skirt, pleated skirt, pants, trousers, jeans, bare legs below upper thigh, white socks, fishnets, sneakers, flat shoes, sandals, barefoot, covered shoulders, high covered chest without cutout, matte cotton fabric"
        }
      },
      "huo_wu": {
        "id": "huo_wu",
        "nameCN": "火舞",
        "nameEN": "huo wu",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·火舞",
        "lockedVersion": "v1",
        "aliases": [
          "火舞",
          "炽火火舞",
          "huo wu",
          "huo_wu"
        ],
        "appearance": {
          "core": "huo wu, douluo dalu, fiery proud young woman, {vibrant fiery crimson-red to rose-coral pink short spiky layered pixie-bob hair, bold bright golden-yellow curved highlight streak on top of hair}, {asymmetrical sweeping wispy red bangs across forehead, pointed short cheek-framing side locks, upturned fiery back hair}, {delicate crimson-red flickering flame mark on center of forehead}, {sharp fiery amber-orange eyes, reddish-gold eyes, dark red-brown winged eyeliner}, arched confident eyebrows, {fierce proud competitive spirit, sharp haughty gaze}, fair porcelain skin, delicate oval V-line face, glossy coral-red lips, glossy crimson-red and black ombre nail polish",
          "body": "tall slender athletic young woman, {shapely lifted breasts, narrow slender waist, slim narrow hips, very long thin slender straight legs, toned slim thighs}, agile elegant silhouette",
          "negative": "long hair, waist-length hair, shoulder-length long hair, ponytail, twin tails, braided hair, blunt bangs, black hair, dark brown hair, blonde hair, blue hair, purple hair, blue eyes, green eyes, purple eyes, childish face, loli, shy timid expression, thick thighs, wide hips, huge hips, plump thighs, chubby legs, large ass, heavy bottom"
        },
        "defaultOutfit": {
          "name": "炽火红金火焰战裙与翻口红坡跟短靴",
          "upper": "{polished metallic gold wide choker collar with small purple-pink gem drop, dark crimson crisscross X-shaped thin leather straps across bare upper chest and collarbones}, {strapless vivid scarlet-red fitted sweetheart bustier with raised gleaming metallic gold flame-wing trim along upper bust and central gold clasp with twin dangling orange-gold teardrop charms}, {scarlet-red outer bodice arching open at waist over deep burgundy-crimson inner front panel striped with crisp vertical gold lines}, {detached deep burgundy-crimson fitted long arm sleeves with ornate sculpted metallic gold flame armbands at top of upper sleeves and subtle crimson flame patterns on forearms}",
          "lower": "{flared high-low burgundy and scarlet-red pleated mini skirt striped with crisp vertical gold trim and flowing longer pleated burgundy-red back tail}, {bare slender thighs and knees, sheer dark burgundy-wine translucent low-calf ankle crew socks}, {vivid crimson-red matte leather ankle boots with gold-trimmed split fold-over V-cuff, front gold ribbon tie, chunky dark-brown wedge heels}",
          "negative": "modern clothes, casual clothes, pants, trousers, jeans, blue dress, white dress, green dress, black dress, floor-length front skirt, long front skirt hiding legs, thighhighs, knee-high socks, pantyhose, tall boots, over-the-knee boots, white socks, black stockings, flat shoes, sneakers, sandals, barefoot, stiletto heels, covered shoulders, shoulder sleeves"
        }
      },
      "a_yin": {
        "id": "a_yin",
        "nameCN": "阿银",
        "nameEN": "a yin",
        "world": "douluo",
        "wbFile": "douluo.json",
        "wbComment": "斗罗 · 人物·阿银",
        "lockedVersion": "v1",
        "aliases": [
          "阿银",
          "蓝银皇阿银",
          "a yin",
          "a_yin",
          "ah yin"
        ],
        "appearance": {
          "core": "a yin, douluo dalu, gentle noble ethereal mature woman, {rich deep cobalt-blue hair, glossy royal sapphire-blue very long straight waist-length hair with subtle cool violet-blue sheen}, {voluminous side-parted sweeping long bang curving gracefully along one cheek while leaving opposite forehead clean}, {prominent asymmetric sculpted silver filigree swirling leaf-crest hairpiece rising on left side of head, smaller delicate silver leaf hairpin above right ear}, {long slender dangling silver-chain crystal bead drop earrings}, {clear serene pale steel-blue eyes, muted ice-blue sapphire eyes, soft gentle almond gaze}, delicate arched thin brows, {warm tender tranquil maternal smile, serene graceful aristocratic aura}, fair porcelain skin, refined oval V-line face, soft rosy-pink lips, delicate clean sheer pale-pink natural nails",
          "body": "tall slender graceful mature woman, {full shapely lifted breasts, very slender narrow waist, slim narrow hips, very long thin slender straight legs, toned slim thighs}, ethereal elegant silhouette",
          "negative": "short hair, bob cut, ponytail, twin tails, braided hair, blunt bangs, blonde hair, brown hair, black hair, light cyan hair, pale pastel aqua hair, green hair, red hair, purple hair, pink hair, red eyes, brown eyes, yellow eyes, green eyes, purple eyes, childish face, loli, angry fierce expression, evil smirk, thick thighs, wide hips, huge hips, plump thighs, chubby legs, large ass, heavy bottom, animal ears"
        },
        "defaultOutfit": {
          "name": "蓝银皇冰蓝银叶高开叉仙裙",
          "upper": "{delicate sculpted silver filigree vine-leaf choker necklace curving cleanly around neck with pointed silver leaf pendant drop in hollow of collarbone}, {luminous pale icy sky-blue satin deep V-neckline sweetheart bustier bodice adorned with ornate sculpted silver metallic blue-silver-grass vine and leaf relief cascading down shoulders and upper bust edges}, {prominent symmetrical sculpted silver-white multi-petal lotus-leaf centerpiece emblem inlaid at center chest beneath cleavage}, {fitted pale sky-blue and silver-grey paneled corset waist belted with thin silver filigree leaf waist chain}, {dual-layer fantasy sleeves: airy sheer translucent pale sky-blue flared short flutter bell oversleeves reaching upper elbows with silver filigree trim over fitted sheer pearl-white long forearm sleeves patterned with ornate deep cobalt-blue swirling vine motifs}",
          "lower": "{dramatic high-split flowing front-open high-low pale icy-blue silk fairy skirt with high thigh-level center-front V-split revealing bare long slender legs, sweeping layered sheer chiffon rear skirt train grading from icy sky-blue to deep royal cobalt-blue with luminous silver-blue vine border embroidery billowing behind}, {bare long slender porcelain legs, delicate translucent silver-white feathered leaf-filigree ankle wrap motifs around lower calves and ankles}, {deep royal-blue pointed-toe stiletto high heel pumps with subtle silver trim}",
          "negative": "modern clothes, casual clothes, pants, trousers, jeans, closed floor-length front skirt, skirt completely hiding legs, mini pleated school skirt, black dress, red dress, pink dress, yellow dress, green dress, purple dress, sleeveless, bare arms, puffy sleeves, stockings, thighhighs, pantyhose, socks, white socks, black stockings, boots, knee-high boots, ankle boots, flat shoes, sneakers, sandals, barefoot, heavy metallic armor"
        }
      }
    }
  };

  function cloneJson(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function dedupeTags(list) {
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var chunk = String(list[i] || '');
      if (!chunk) continue;
      var parts = chunk.split(',');
      for (var j = 0; j < parts.length; j++) {
        var tag = parts[j].trim();
        if (!tag) continue;
        var key = tag.toLowerCase();
        if (!seen[key]) {
          seen[key] = 1;
          out.push(tag);
        }
      }
    }
    return out.join(', ');
  }

  function isAsciiAlias(s) {
    return /^[\x20-\x7e]+$/.test(s);
  }

  function buildAliasRegex(alias) {
    var escaped = escapeRegex(alias);
    if (isAsciiAlias(alias)) {
      return new RegExp('(?<![a-zA-Z0-9_])' + escaped + '(?![a-zA-Z0-9_])', 'i');
    }
    return new RegExp(escaped, 'i');
  }

  function normalizeRegistry(reg) {
    var base = reg && typeof reg === 'object' ? cloneJson(reg) : cloneJson(FALLBACK_REGISTRY);
    if (!base.globalRules) base.globalRules = cloneJson(FALLBACK_REGISTRY.globalRules);
    if (!base.characters || typeof base.characters !== 'object') base.characters = {};
    return base;
  }

  function createEngine(initialRegistry) {
    var registry = normalizeRegistry(initialRegistry || FALLBACK_REGISTRY);

    function getRegistry() {
      return registry;
    }

    function setRegistry(nextReg) {
      registry = normalizeRegistry(nextReg);
      return registry;
    }

    function listCharacters() {
      return Object.keys(registry.characters).map(function (k) {
        return registry.characters[k];
      });
    }

    function resolveCharacter(nameOrAlias) {
      var q = String(nameOrAlias || '').trim().toLowerCase();
      if (!q) return null;
      var chars = listCharacters();
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        if (String(ch.id || '').toLowerCase() === q) return ch;
        if (String(ch.nameCN || '').toLowerCase() === q) return ch;
        if (String(ch.nameEN || '').toLowerCase() === q) return ch;
        var aliases = Array.isArray(ch.aliases) ? ch.aliases : [];
        for (var j = 0; j < aliases.length; j++) {
          if (String(aliases[j] || '').trim().toLowerCase() === q) return ch;
        }
      }
      return null;
    }

    function detectSceneMode(text, opts) {
      opts = opts || {};
      var src = String(text || '');
      if (opts.forceMode === 'nsfw' || opts.forceMode === 'outfit_override' || opts.forceMode === 'default') {
        return { mode: opts.forceMode, triggerWord: opts.forceMode };
      }
      var nsfwRe = new RegExp(registry.globalRules.nsfwPattern, 'i');
      var nsfwMatch = src.match(nsfwRe);
      if (nsfwMatch) {
        return { mode: 'nsfw', triggerWord: nsfwMatch[0] };
      }
      if (opts.hasCustomClothes) {
        return { mode: 'outfit_override', triggerWord: 'MVU衣着状态' };
      }
      var outfitRe = new RegExp(registry.globalRules.outfitOverridePattern, 'i');
      var outfitMatch = src.match(outfitRe);
      if (outfitMatch) {
        return { mode: 'outfit_override', triggerWord: outfitMatch[0] };
      }
      return { mode: 'default', triggerWord: '' };
    }

    function isSoloMalePrompt(text) {
      var s = String(text || '');
      return /\b1boy\b/i.test(s) && !/\b(?:1girl|2girls|3girls|4girls|multiple\s+girls)\b/i.test(s);
    }

    function isSingleFemalePrompt(text) {
      var s = String(text || '');
      return /\b1girl\b/i.test(s) && !/\b(?:2girls|3girls|4girls|multiple\s+girls)\b/i.test(s);
    }

    function isSoloFemalePrompt(text) {
      return isSingleFemalePrompt(text) && !/\b(?:1boy|2boys|3boys|multiple\s+boys)\b/i.test(String(text || ''));
    }

    function isFlatMultiPersonPrompt(text) {
      var s = String(text || '');
      if (/Scene\s+Composition\s*:/i.test(s) && /Character\s+\d+\s+Prompt\s*:/i.test(s)) return false;
      if (/\b(?:2girls|3girls|4girls|5girls|multiple\s+girls)\b/i.test(s)) return true;
      if (/\b1girl\b/i.test(s) && /\b(?:1boy|2boys|3boys|multiple\s+boys)\b/i.test(s)) return true;
      return false;
    }

    // 顶层逗号拆分：完整尊重 {...} / (...) / [...] / $...$ 配对层级，绝不拆碎 NAI5 加权花括号
    function splitTopLevelCommas(str) {
      var s = String(str || '');
      var out = [];
      var cur = '';
      var braceDepth = 0;
      var parenDepth = 0;
      var bracketDepth = 0;
      var inDollar = false;
      for (var i = 0; i < s.length; i++) {
        var ch = s[i];
        if (ch === '$') {
          inDollar = !inDollar;
          cur += ch;
          continue;
        }
        if (!inDollar) {
          if (ch === '{') braceDepth++;
          else if (ch === '}' && braceDepth > 0) braceDepth--;
          else if (ch === '(') parenDepth++;
          else if (ch === ')' && parenDepth > 0) parenDepth--;
          else if (ch === '[') bracketDepth++;
          else if (ch === ']' && bracketDepth > 0) bracketDepth--;
        }
        if (ch === ',' && !inDollar && braceDepth === 0 && parenDepth === 0 && bracketDepth === 0) {
          out.push(cur);
          cur = '';
        } else {
          cur += ch;
        }
      }
      if (cur !== '') out.push(cur);
      return out;
    }

    function takeTopLevelGroups(tagStr, maxGroups, maxChars) {
      var groups = splitTopLevelCommas(String(tagStr || ''))
        .map(function (g) { return g.trim(); })
        .filter(Boolean);
      var out = [];
      var used = 0;
      for (var i = 0; i < groups.length && out.length < maxGroups; i++) {
        var g = groups[i];
        if (maxChars && out.length > 0 && (used + g.length + 2) > maxChars) break;
        out.push(g);
        used += g.length + 2;
      }
      return out.join(', ');
    }

    function splitPromptSentences(promptText) {
      var s = String(promptText || '');
      var out = [];
      var cur = '';
      var braceDepth = 0;
      var inDollar = false;
      for (var i = 0; i < s.length; i++) {
        var ch = s[i];
        cur += ch;
        if (ch === '$') inDollar = !inDollar;
        else if (!inDollar && ch === '{') braceDepth++;
        else if (!inDollar && ch === '}' && braceDepth > 0) braceDepth--;
        if (!inDollar && braceDepth === 0 && ch === '.') {
          var next = s[i + 1];
          if (next === undefined || /\s/.test(next)) {
            out.push(cur.trim());
            cur = '';
          }
        }
      }
      if (cur.trim()) out.push(cur.trim());
      return out;
    }

    // 预扫描保护禁区（思考区/变量块/对话标签/FM_DNA），禁区内残缺 startTag 一律跳过
    function collectProtectedRanges(src) {
      var ranges = [];
      var tagRes = [
        /<ta_plan\b[^>]*>[\s\S]*?<\/ta_plan>/gi,
        /<think\b[^>]*>[\s\S]*?<\/think>/gi,
        /<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi,
        /<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable>/gi,
        /<logic_check\b[^>]*>[\s\S]*?<\/logic_check>/gi,
        /<sh-cot-dialog\b[^>]*>[\s\S]*?<\/sh-cot-dialog>/gi,
        /<!--FM_DNA:[\s\S]*?-->/gi
      ];
      for (var i = 0; i < tagRes.length; i++) {
        var re = tagRes[i];
        var m;
        while ((m = re.exec(src)) !== null) {
          ranges.push([m.index, m.index + m[0].length]);
        }
      }
      return ranges;
    }

    function isOffsetInRanges(offset, ranges) {
      for (var i = 0; i < ranges.length; i++) {
        if (offset >= ranges[i][0] && offset < ranges[i][1]) return true;
      }
      return false;
    }

    // 内容合法性门禁：严禁把任何含结构标签或中文叙述正文吞成生图块
    function isValidImagePromptBlock(inner) {
      var s = String(inner || '').trim();
      if (!s) return false;
      if (/<\/?(?:ta_plan|ta_zh|ta_time|think|thinking|UpdateVariable|logic_check|sh-cot-dialog|div|p|section|script)\b/i.test(s)) {
        return false;
      }
      if (/\r?\n\s*\r?\n/.test(s)) return false;
      // 去掉已有占位符后再检查正文中文占比，防止误杀中文叙事或纯中文提及
      var plain = s.replace(/\$[^$]*\$/g, '');
      var cjkMatches = plain.match(/[\u4e00-\u9fff]/g);
      var cjkCount = cjkMatches ? cjkMatches.length : 0;
      var asciiMatches = plain.match(/[a-zA-Z]/g);
      var asciiCount = asciiMatches ? asciiMatches.length : 0;
      if (cjkCount >= 4 && asciiCount < 6 && s.indexOf('$') === -1) return false;
      if (cjkCount > 15) {
        var hasImageAnchor = /\b(?:1girl|2girls|3girls|4girls|1boy|2boys|solo|safe|sensitive|nsfw|explicit|general|questionable|masterpiece|Scene\s+Composition|Character\s+\d+\s+Prompt|indoors|outdoors|from\s+(?:above|below|side|behind|front)|close-up|cowboy\s+shot|wide\s+shot|full\s+body)\b/i.test(plain);
        if (!hasImageAnchor || cjkCount > 40) return false;
      }
      return true;
    }

    // 严格安全扫描所有合法 image###...### 区间：绝不跨未闭合 startTag 或结构标签吞并正文
    function findValidImageBlocks(src, startTag, endTag) {
      var blocks = [];
      if (!src || !startTag || !endTag) return blocks;
      var protectedRanges = collectProtectedRanges(src);
      var sLen = startTag.length;
      var eLen = endTag.length;
      var pos = 0;

      while (pos < src.length) {
        var sIdx = src.indexOf(startTag, pos);
        if (sIdx === -1) break;

        // 若 startTag 位于思考区/变量区等禁区，跳过当前起点，继续扫描后续位置
        if (isOffsetInRanges(sIdx, protectedRanges)) {
          pos = sIdx + sLen;
          continue;
        }

        var innerStart = sIdx + sLen;
        var nextStart = src.indexOf(startTag, innerStart);
        var eIdx = src.indexOf(endTag, innerStart);
        if (eIdx === -1) break;

        // 关键防串台护栏：若在闭合 endTag 前先遇到下一个 startTag，
        // 说明前一个 startTag 是未闭合的孤立文本，放弃前一个并从下一个 startTag 重新起算
        if (nextStart !== -1 && nextStart < eIdx) {
          pos = nextStart;
          continue;
        }

        var inner = src.slice(innerStart, eIdx);
        var blockEnd = eIdx + eLen;
        if (isValidImagePromptBlock(inner)) {
          blocks.push({
            start: sIdx,
            end: blockEnd,
            innerStart: innerStart,
            innerEnd: eIdx,
            inner: inner
          });
          pos = blockEnd;
        } else {
          // 异常假块：不吞噬其内部可能藏着的真实起点，仅推进过当前 startTag
          pos = innerStart;
        }
      }
      return blocks;
    }

    function isCharacterExcluded(ch, promptText, contextText) {
      if (!ch) return true;
      var pTxt = String(promptText || '');
      if (isSoloMalePrompt(pTxt)) return true;
      if (ch.excludePattern) {
        try {
          var exRe = new RegExp(ch.excludePattern, 'i');
          if (exRe.test(pTxt)) return true;
          // 当 prompt 本身未明确出现该角色名，仅靠上下文反推时，若上下文命中男装/伪装词也隔离
          if (contextText && exRe.test(String(contextText))) {
            var directNamed = false;
            var aliases = (Array.isArray(ch.aliases) ? ch.aliases : []).concat([ch.nameCN, ch.nameEN]).filter(Boolean);
            for (var i = 0; i < aliases.length; i++) {
              if (buildAliasRegex(aliases[i]).test(pTxt)) { directNamed = true; break; }
            }
            if (!directNamed) return true;
          }
        } catch (_) {}
      }
      return false;
    }

    function findMatchesInText(text, opts) {
      opts = opts || {};
      var src = String(text || '');
      if (!src.trim()) return [];
      var chars = listCharacters();
      var hits = [];
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        if (isCharacterExcluded(ch, src, opts.contextText)) continue;
        var aliases = (Array.isArray(ch.aliases) ? ch.aliases : [])
          .concat([ch.nameCN, ch.nameEN])
          .filter(Boolean)
          .sort(function (a, b) { return b.length - a.length; });
        var matchedAlias = null;
        for (var j = 0; j < aliases.length; j++) {
          var re = buildAliasRegex(aliases[j]);
          if (re.test(src)) {
            matchedAlias = aliases[j];
            break;
          }
        }
        if (matchedAlias) {
          hits.push({ character: ch, matchedAlias: matchedAlias });
        }
      }
      return hits;
    }

    function stripMetaNoise(rawMsg) {
      return String(rawMsg || '')
        .replace(/<ta_plan\b[^>]*>[\s\S]*?<\/ta_plan>/gi, '')
        .replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '')
        .replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, '')
        .replace(/<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable>/gi, '')
        .replace(/<!--FM_DNA:[\s\S]*?-->/gi, '')
        .replace(/<logic_check\b[^>]*>[\s\S]*?<\/logic_check>/gi, '');
    }

    // 针对 FilmMaster V38.2：当单女镜头 image### 内未写角色名时，结合同楼正文与 MVU 在场女角反推唯一锁定主体
    function inferCharacterFromContext(innerPrompt, narrativeBefore, opts) {
      opts = opts || {};
      if (!isSingleFemalePrompt(innerPrompt)) return null;
      var recent = String(narrativeBefore || '').slice(-600);
      var chars = listCharacters();

      // 1) 优先从紧邻前文（最近 600 字）找出现的已锁角色（严格受 excludePattern 隔离）
      var nearHits = [];
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        if (isCharacterExcluded(ch, innerPrompt, recent)) continue;
        var aliases = (Array.isArray(ch.aliases) ? ch.aliases : []).concat([ch.nameCN, ch.nameEN]).filter(Boolean);
        var lastPos = -1;
        var hitAlias = '';
        for (var j = 0; j < aliases.length; j++) {
          var a = aliases[j];
          var idx = recent.toLowerCase().lastIndexOf(String(a).toLowerCase());
          if (idx > lastPos) {
            lastPos = idx;
            hitAlias = a;
          }
        }
        if (lastPos >= 0) {
          nearHits.push({ character: ch, matchedAlias: hitAlias, lastPos: lastPos });
        }
      }
      if (nearHits.length === 1) {
        return { character: nearHits[0].character, matchedAlias: '', inferredFrom: 'narrative_unique' };
      }
      if (nearHits.length > 1) {
        nearHits.sort(function (a, b) { return b.lastPos - a.lastPos; });
        // 仅当最近角色显著更靠近当前插图且前文未出现其他已锁角色紧邻并列时才推断，避免多人误判
        if (nearHits[0].lastPos - nearHits[1].lastPos >= 80) {
          return { character: nearHits[0].character, matchedAlias: '', inferredFrom: 'narrative_nearest' };
        }
        return null;
      }

      // 2) 若前文未写名，回退检查 MVU 当前在场互动女性名单（仅当恰好 1 位已锁角色在场且未被隔离）
      var activeFemales = Array.isArray(opts.activeFemales) ? opts.activeFemales : [];
      var activeLocked = [];
      for (var k = 0; k < activeFemales.length; k++) {
        var resolved = resolveCharacter(activeFemales[k]);
        if (resolved && !isCharacterExcluded(resolved, innerPrompt, recent)) {
          if (!activeLocked.some(function (x) { return x.id === resolved.id; })) {
            activeLocked.push(resolved);
          }
        }
      }
      if (activeLocked.length === 1) {
        return { character: activeLocked[0], matchedAlias: '', inferredFrom: 'mvu_active_unique' };
      }
      return null;
    }

    // 冲突短语黑名单清洗：默认保留全部动作/神态/特写/亲密/换装描写，仅精准剥离冲突发色/瞳色与常态泛写衣服
    var HAIR_CONFLICT_RE = /\b(?:hair|updo|bun|buns|ponytail|braid|braids|bangs|bob\s+cut|bob\s+hair|sidelocks|twin\s+tails|pixie-bob|haircut|locks)\b/i;
    var EYE_COLOR_RE = /\b(?:(?:deep|vivid|bright|pale|dark|light|warm|cold|sharp|clear|soft|glowing|alluring|serene|fiery|crystal|royal|sapphire|emerald|crimson|burgundy|amber|hazel|violet|amethyst|purple|aqua|blue|green|red|brown|gold|golden|yellow|pink|rose|steel|ice|grey|gray|silver)[-\s]+){1,4}(?:fox[-\s]+|almond[-\s]+)?eyes\b/i;
    var EYE_STATE_RE = /\b(?:half-closed|closed|narrowed|wide|teary|watery|wet|fluttering|looking|gazing|staring|glancing|shut|averted|locked|in\s+pleasure|in\s+tears|with\s+tears|misty)\b/i;
    var GENERIC_WEAR_RE = /^(?:wearing|dressed\s+in)\b/i;
    var GENERIC_OUTFIT_NOUN_RE = /\b(?:gown|dress|robe|outfit|uniform|armor|tunic|skirt|clothes|attire|costume|blouse|shirt|trousers|pants|bustier|corset|kimono|cheongsam|suit|coat|jacket)\b/i;

    function cleanSingleChunkForLockedChar(rawChunk, sceneMode) {
      var part = String(rawChunk || '').trim();
      if (!part) return '';
      // 保护已有占位符或动作主干
      if (part.indexOf('$') !== -1) return part;

      var plain = part.replace(/[{}]/g, '').trim();

      // 1) 剥离以 "with <发色/发型>" 开头或纯描述发色/发型的短语（保留含明显动作动词的句子）
      if (HAIR_CONFLICT_RE.test(plain) && !/\b(?:holding|kissing|gripping|pulling|clinging|embracing|leaning|resting|standing|sitting|lying|kneeling|pressing|pressed|brushing|tucking|stroking|touching)\b/i.test(plain)) {
        return '';
      }

      // 2) 剥离纯瞳色短语；若同时带神态（如 "vivid sapphire-blue eyes half-closed"），仅剥瞳色形容词保留 "eyes half-closed"
      if (EYE_COLOR_RE.test(plain)) {
        if (EYE_STATE_RE.test(plain)) {
          var keptState = plain.replace(EYE_COLOR_RE, 'eyes').replace(/^with\s+/i, '').replace(/\s{2,}/g, ' ').trim();
          return keptState;
        }
        return '';
      }

      // 3) 仅在常态 (default) 剥离 AI 泛写常态衣服（wearing a white blouse...）；换装/半脱/NSFW 一律保留
      if (sceneMode === 'default' && GENERIC_WEAR_RE.test(plain) && GENERIC_OUTFIT_NOUN_RE.test(plain)) {
        return '';
      }

      return part;
    }

    // 针对单人 FilmMaster 句：清洗首句内冲突发色/瞳色/常态衣服，100% 保留动作、神态、特写与换装/NSFW 描写
    function stripFilmMasterConflictTraits(promptText, sceneMode) {
      var s = String(promptText || '');
      var m = s.match(/([\s\S]*?\.\s*)(A\s+[^.,]{3,140}?\b(?:woman|girl|lady|maiden|empress)\b)([\s\S]*)/i);
      if (!m) return s;

      var prefix = m[1];
      var subjectHead = m[2];
      var tail = String(m[3] || '').trim();

      // 仅清洗紧跟的第一句，后续句子完全原样保留
      var sentences = splitPromptSentences(subjectHead + (tail ? (tail.startsWith(',') ? tail : ' ' + tail) : ''));
      if (sentences.length === 0) return s;

      var firstSent = sentences[0];
      var hadPeriod = /\.$/.test(firstSent);
      var firstBody = hadPeriod ? firstSent.slice(0, -1) : firstSent;
      var afterFirst = sentences.length > 1 ? (' ' + sentences.slice(1).join(' ')) : '';

      // 拆出主体与后面的 "with ..." 尾巴：例如 "A tall curvy woman with long wavy blonde hair, green eyes, ..."
      var firstChunks = splitTopLevelCommas(firstBody);
      if (firstChunks.length === 0) return s;

      var headChunk = firstChunks[0].trim();
      var extraFromHead = [];
      var headWithMatch = headChunk.match(/^(A\s+[^,]{3,140}?\b(?:woman|girl|lady|maiden|empress)\b)\s+with\s+([\s\S]+)$/i);
      if (headWithMatch) {
        var cleanedWithTail = cleanSingleChunkForLockedChar('with ' + headWithMatch[2], sceneMode);
        headChunk = 'The woman';
        if (cleanedWithTail) extraFromHead.push(cleanedWithTail);
      } else {
        headChunk = 'The woman';
      }

      var kept = extraFromHead.slice();
      for (var i = 1; i < firstChunks.length; i++) {
        var rawPart = firstChunks[i].trim();
        if (!rawPart) continue;
        // 去掉紧跟 subject 后孤立的 "with " 前导，但保留 "with a calm smile" 这类神态短语
        var probe = rawPart;
        var cleaned = cleanSingleChunkForLockedChar(probe, sceneMode);
        if (cleaned) kept.push(cleaned);
      }

      // 安全兜底：如果清洗后把整句信息掏空（绝不允许退化成孤立 "The woman."），保留原句动作部分
      if (kept.length === 0 && firstChunks.length > 1) {
        return s;
      }

      var rebuiltFirst = (kept.length > 0 ? (headChunk + ', ' + kept.join(', ')) : headChunk) + (hadPeriod ? '.' : '');
      return (prefix + rebuiltFirst + afterFirst)
        .replace(/\s*,\s*,\s*/g, ', ')
        .replace(/\.\s*,/g, '. ')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }

    // 针对平铺多人自然语言图（如 "On the left, a tall ... woman, bibi dong, with {...}, wearing ..., holding ..."）的单句清洗
    function cleanFlatMultiCharSentence(sentence, ch, matchedAlias, sceneMode, replacementTags) {
      var s = String(sentence || '').trim();
      if (!s) return s;
      var hadPeriod = /\.$/.test(s);
      var body = hadPeriod ? s.slice(0, -1) : s;
      var chunks = splitTopLevelCommas(body);
      var aliasRe = matchedAlias ? buildAliasRegex(matchedAlias) : null;
      var injected = false;
      var out = [];

      for (var i = 0; i < chunks.length; i++) {
        var raw = chunks[i].trim();
        if (!raw) continue;

        if (!injected && aliasRe && aliasRe.test(raw)) {
          // 如果别名后紧跟 "with <冲突发色/外貌>"（中间无逗号），一并清洗 "with ..." 尾巴
          var aliasWithTail = raw.match(new RegExp('^([\\s\\S]*?' + aliasRe.source + ')\\s+with\\s+([\\s\\S]+)$', 'i'));
          if (aliasWithTail) {
            var beforeWith = aliasWithTail[1].replace(aliasRe, replacementTags);
            var cleanedTail = cleanSingleChunkForLockedChar('with ' + aliasWithTail[2], sceneMode);
            out.push(cleanedTail ? (beforeWith + ', ' + cleanedTail) : beforeWith);
          } else if (raw.replace(aliasRe, '').replace(/[,.\s{}()]/g, '') === '') {
            out.push(replacementTags);
          } else {
            out.push(raw.replace(aliasRe, replacementTags));
          }
          injected = true;
          continue;
        }

        // 若某分块包含 "woman with <hair>"（别名和发色连在一起），仅清发色保留主语
        var inlineWithHair = raw.match(/^([\s\S]*?\b(?:woman|girl|lady|maiden|empress)\b)\s+with\s+([\s\S]+)$/i);
        if (inlineWithHair) {
          var keptTail = cleanSingleChunkForLockedChar('with ' + inlineWithHair[2], sceneMode);
          out.push(keptTail ? (inlineWithHair[1].trim() + ', ' + keptTail) : inlineWithHair[1].trim());
          continue;
        }

        var cleaned = cleanSingleChunkForLockedChar(raw, sceneMode);
        if (cleaned) out.push(cleaned);
      }

      if (!injected) {
        out.unshift(replacementTags);
      }

      return out.join(', ').replace(/\s*,\s*,\s*/g, ', ').replace(/\s{2,}/g, ' ').trim() + (hadPeriod ? '.' : '');
    }

    function isAlreadyLocked(text, ch) {
      var src = String(text || '');
      if (src.indexOf(PREFIX + ch.nameCN) !== -1) return true;
      var anchor = String(ch.appearance && ch.appearance.core || '').split(',').slice(2, 4).join(',').trim();
      if (anchor && anchor.length >= 18 && src.toLowerCase().indexOf(anchor.toLowerCase()) !== -1) {
        return true;
      }
      return false;
    }

    function getTagsForCharacter(ch, sceneMode) {
      var appCore = String(ch.appearance && ch.appearance.core || '').trim();
      var appBody = String(ch.appearance && ch.appearance.body || '').trim();
      var appNeg = String(ch.appearance && ch.appearance.negative || '').trim();
      var outUpper = String(ch.defaultOutfit && ch.defaultOutfit.upper || '').trim();
      var outLower = String(ch.defaultOutfit && ch.defaultOutfit.lower || '').trim();
      var outNeg = String(ch.defaultOutfit && ch.defaultOutfit.negative || '').trim();

      var appearanceTags = [appCore, appBody].filter(Boolean).join(', ');
      var outfitTags = sceneMode === 'default' ? [outUpper, outLower].filter(Boolean).join(', ') : '';
      var positiveTags = [appearanceTags, outfitTags].filter(Boolean).join(', ');
      var negativeTags = sceneMode === 'default'
        ? dedupeTags([appNeg, outNeg])
        : appNeg;

      return {
        appearanceTags: appearanceTags,
        outfitTags: outfitTags,
        positiveTags: positiveTags,
        negativeTags: negativeTags,
        outfitApplied: sceneMode === 'default'
      };
    }

    function detectCameraAngle(text) {
      var low = String(text || '').toLowerCase();
      if (low.indexOf('from behind') !== -1 || low.indexOf('back view') !== -1) return 'from behind';
      if (low.indexOf('side view') !== -1 || low.indexOf('from side') !== -1) return 'from side';
      return 'front view';
    }

    function buildChatu8Placeholder(ch, sceneMode, angle) {
      if (sceneMode === 'default') {
        var charJson = JSON.stringify({
          name: PREFIX + ch.nameCN + '·默认',
          angle: angle || 'front view',
          upperBody: 'sfw',
          lowerBody: 'sfw'
        });
        var outfitName = PREFIX + ch.nameCN + '·' + (ch.defaultOutfit && ch.defaultOutfit.name || '经典服装');
        var outfitJson = JSON.stringify({
          name: outfitName,
          upperBody: 'visible',
          lowerBody: 'visible'
        });
        return '$' + charJson + '$, $' + outfitJson + '$';
      }
      var bodyState = sceneMode === 'nsfw' ? 'nsfw' : 'sfw';
      var baseJson = JSON.stringify({
        name: PREFIX + ch.nameCN,
        angle: angle || 'front view',
        upperBody: bodyState,
        lowerBody: bodyState
      });
      return '$' + baseJson + '$';
    }

    function applyToSingleSegment(segmentText, opts) {
      opts = opts || {};
      var mode = opts.outputMode || 'expand'; // 'expand' | 'chatu8_placeholder'
      var hits = findMatchesInText(segmentText, opts);
      var inferred = false;
      if (hits.length === 0 && opts.inferredHit && opts.inferredHit.character) {
        hits = [opts.inferredHit];
        inferred = true;
      }
      if (hits.length === 0) {
        return {
          changed: false,
          prompt: segmentText,
          negativeToAdd: '',
          matches: []
        };
      }

      var sceneInfo = detectSceneMode(segmentText, opts);
      var angle = detectCameraAngle(segmentText);
      var updated = String(segmentText || '');
      var negList = [];
      var matchSummaries = [];
      var changed = false;

      // 单人命中锁定角色时，先清洗 FilmMaster 自然语言句中冲突的外貌/常态衣服词（保留机位/光影/动作与换装/NSFW）
      if (hits.length === 1 && isSoloFemalePrompt(updated) && !isAlreadyLocked(updated, hits[0].character)) {
        var cleaned = stripFilmMasterConflictTraits(updated, sceneInfo.mode);
        if (cleaned !== updated) {
          updated = cleaned;
        }
      }

      for (var i = 0; i < hits.length; i++) {
        var ch = hits[i].character;
        var matchedAlias = hits[i].matchedAlias || '';
        var tags = getTagsForCharacter(ch, sceneInfo.mode);
        var already = isAlreadyLocked(updated, ch);

        matchSummaries.push({
          id: ch.id,
          nameCN: ch.nameCN,
          nameEN: ch.nameEN,
          lockedVersion: ch.lockedVersion || 'v1',
          matchedAlias: matchedAlias || (inferred ? ('inferred:' + (hits[i].inferredFrom || 'context')) : ''),
          sceneMode: sceneInfo.mode,
          triggerWord: sceneInfo.triggerWord,
          outfitApplied: tags.outfitApplied,
          alreadyPresent: already,
          negativeTags: tags.negativeTags
        });

        if (tags.negativeTags) {
          negList.push(tags.negativeTags);
        }

        if (already) continue;

        var injection = mode === 'chatu8_placeholder'
          ? buildChatu8Placeholder(ch, sceneInfo.mode, angle)
          : tags.positiveTags;

        if (matchedAlias) {
          var aliasRe = buildAliasRegex(matchedAlias);
          if (aliasRe.test(updated)) {
            updated = updated.replace(aliasRe, injection);
          } else {
            updated = injection + ', ' + updated;
          }
        } else {
          // FilmMaster 无角色名自然语言句：将锁定词精准注入在 Tag 区开头（1girl, solo 后）以保证 NAI5 最高权重
          var soloAnchor = /\b1girl\s*,\s*solo\b/i;
          if (soloAnchor.test(updated)) {
            updated = updated.replace(soloAnchor, function (m) { return m + ', ' + injection; });
          } else {
            updated = injection + ', ' + updated;
          }
        }
        changed = true;
      }

      updated = updated.replace(/\s*,\s*,\s*/g, ', ').replace(/^,\s*|,\s*$/g, '').trim();
      return {
        changed: changed,
        prompt: updated,
        negativeToAdd: dedupeTags(negList),
        matches: matchSummaries
      };
    }

    // 平铺多人安全锁定词构造：仅输出高权正面特征，绝不走全局 negative 占位符，且控制长度避免超过 NAI5 T5 窗口
    function buildMultiSafePositiveTags(ch, sceneMode, lockedCountInBlock, fullPrompt) {
      var appCore = String(ch.appearance && ch.appearance.core || '').trim();
      if (sceneMode !== 'default') {
        return appCore;
      }
      var outUpper = String(ch.defaultOutfit && ch.defaultOutfit.upper || '').trim();
      var outLower = String(ch.defaultOutfit && ch.defaultOutfit.lower || '').trim();
      if (lockedCountInBlock >= 2) {
        var compactUpper = takeTopLevelGroups(outUpper, 5, 780);
        return [appCore, compactUpper].filter(Boolean).join(', ');
      }
      var needsLower = /\b(?:full\s+body|wide\s+shot|long\s+shot|from\s+below|kneeling|standing\s+full)\b/i.test(String(fullPrompt || ''));
      var lowerChunk = needsLower ? takeTopLevelGroups(outLower, 2, 260) : '';
      return [appCore, outUpper, lowerChunk].filter(Boolean).join(', ');
    }

    // 平铺多人图（如 FilmMaster 2girls, 1boy / 1girl, 1boy）按人物分句独立锁定，零全局负向词互杀、不伤男主/他人分句
    function applyFlatMultiPersonLocks(promptText, opts) {
      opts = opts || {};
      var raw = String(promptText || '');
      var globalHits = findMatchesInText(raw, opts);
      var sentences = splitPromptSentences(raw);
      // 句首 Tag 区（第一句）用来检测整图级 nsfw 标记，但绝不用别的角色的服饰词污染当前角色
      var tagHeader = sentences.length > 1 ? sentences[0] : '';
      var headerNsfwRe = new RegExp(registry.globalRules.nsfwPattern, 'i');
      var globalNsfwMatch = tagHeader ? tagHeader.match(headerNsfwRe) : null;

      // 兼容 1girl, 1boy 无角色名自然语言句：若经正文/MVU反推得到唯一已锁女主，仅锁入女性分句，绝不碰男主分句
      if (globalHits.length === 0 && opts.inferredHit && opts.inferredHit.character && isSingleFemalePrompt(raw)) {
        var infCh = opts.inferredHit.character;
        var femaleSentIdx = -1;
        for (var fi = 1; fi < sentences.length; fi++) {
          var cand = sentences[fi];
          if (/\b(?:woman|girl|lady|maiden|empress)\b/i.test(cand) &&
              !/\b(?:young\s+man|tall\s+lean[^.,]*man|handsome\s+man|1boy|boy\s+with|gentleman|prince|male\s+figure)\b/i.test(cand)) {
            femaleSentIdx = fi;
            break;
          }
        }
        if (femaleSentIdx !== -1) {
          var fSent = sentences[femaleSentIdx];
          var fAlready = isAlreadyLocked(fSent, infCh);
          var fScene = globalNsfwMatch
            ? { mode: 'nsfw', triggerWord: globalNsfwMatch[0] }
            : detectSceneMode(fSent, opts);
          var fSummary = {
            id: infCh.id,
            nameCN: infCh.nameCN,
            nameEN: infCh.nameEN,
            lockedVersion: infCh.lockedVersion || 'v1',
            matchedAlias: 'inferred:' + (opts.inferredHit.inferredFrom || 'context'),
            sceneMode: fScene.mode,
            triggerWord: fScene.triggerWord,
            outfitApplied: fScene.mode === 'default',
            alreadyPresent: fAlready,
            multiSafe: true,
            negativeTags: ''
          };
          if (fAlready) {
            return { changed: false, isMultiRole: false, prompt: raw, negativeToAdd: '', matches: [fSummary] };
          }
          var fPos = buildMultiSafePositiveTags(infCh, fScene.mode, 1, raw);
          var fNext = cleanFlatMultiCharSentence(fSent, infCh, '', fScene.mode, fPos);
          // 优先放到女性主语后面而非句首位置词之前，保持空间叙事自然
          if (fNext.indexOf(fPos) === 0) {
            var subjRe = /(\b(?:woman|girl|lady|maiden|empress)\b)/i;
            if (subjRe.test(fSent)) {
              var cleanedBody = cleanFlatMultiCharSentence(fSent.replace(subjRe, '$1, __SHN_SLOT__,'), infCh, '__SHN_SLOT__', fScene.mode, fPos);
              fNext = cleanedBody;
            }
          }
          sentences[femaleSentIdx] = fNext;
          return {
            changed: fNext !== fSent,
            isMultiRole: false,
            prompt: sentences.join(' ').replace(/\s*,\s*,\s*/g, ', ').replace(/\s{2,}/g, ' ').trim(),
            negativeToAdd: '',
            matches: [fSummary]
          };
        }
      }

      if (globalHits.length === 0) {
        return { changed: false, isMultiRole: false, prompt: raw, negativeToAdd: '', matches: [] };
      }

      var lockedCountInBlock = globalHits.length;
      var changedAny = false;
      var matchSummaries = [];
      var handledIds = Object.create(null);

      for (var sIdx = 0; sIdx < sentences.length; sIdx++) {
        var sent = sentences[sIdx];
        var sentHits = findMatchesInText(sent, opts);
        if (sentHits.length === 0) continue;

        if (sentHits.length === 1) {
          var hit = sentHits[0];
          var ch = hit.character;
          var already = isAlreadyLocked(sent, ch);
          var localScene = globalNsfwMatch
            ? { mode: 'nsfw', triggerWord: globalNsfwMatch[0] }
            : detectSceneMode(sent, opts);

          matchSummaries.push({
            id: ch.id,
            nameCN: ch.nameCN,
            nameEN: ch.nameEN,
            lockedVersion: ch.lockedVersion || 'v1',
            matchedAlias: hit.matchedAlias,
            sceneMode: localScene.mode,
            triggerWord: localScene.triggerWord,
            outfitApplied: localScene.mode === 'default',
            alreadyPresent: already,
            multiSafe: true,
            negativeTags: ''
          });
          handledIds[ch.id] = true;

          if (!already) {
            var multiPos = buildMultiSafePositiveTags(ch, localScene.mode, lockedCountInBlock, raw);
            var nextSent = cleanFlatMultiCharSentence(sent, ch, hit.matchedAlias, localScene.mode, multiPos);
            if (nextSent !== sent) {
              sentences[sIdx] = nextSent;
              changedAny = true;
            }
          }
        } else {
          // 同一句里出现多位已锁角色（如纯逗号平铺图）：各自原地替换且不删除同句他人描写
          var curSent = sent;
          for (var h = 0; h < sentHits.length; h++) {
            var mh = sentHits[h];
            var mch = mh.character;
            var malready = isAlreadyLocked(curSent, mch);
            var mScene = globalNsfwMatch
              ? { mode: 'nsfw', triggerWord: globalNsfwMatch[0] }
              : detectSceneMode(curSent, opts);
            matchSummaries.push({
              id: mch.id,
              nameCN: mch.nameCN,
              nameEN: mch.nameEN,
              lockedVersion: mch.lockedVersion || 'v1',
              matchedAlias: mh.matchedAlias,
              sceneMode: mScene.mode,
              triggerWord: mScene.triggerWord,
              outfitApplied: mScene.mode === 'default',
              alreadyPresent: malready,
              multiSafe: true,
              negativeTags: ''
            });
            handledIds[mch.id] = true;
            if (!malready) {
              var mPos = buildMultiSafePositiveTags(mch, mScene.mode, lockedCountInBlock, raw);
              var aRe = buildAliasRegex(mh.matchedAlias);
              if (aRe.test(curSent)) {
                curSent = curSent.replace(aRe, mPos);
                changedAny = true;
              }
            }
          }
          sentences[sIdx] = curSent;
        }
      }

      var rebuilt = sentences.join(' ').replace(/\s*,\s*,\s*/g, ', ').replace(/\s{2,}/g, ' ').trim();
      return {
        changed: changedAny,
        isMultiRole: false,
        prompt: rebuilt,
        negativeToAdd: '',
        matches: matchSummaries
      };
    }

    // 支持智绘姬分角色格式：Scene Composition: ...; Character 1 Prompt: ...; Character 1 UC: ...; Character 2 Prompt: ...
    function applyLocksToPrompt(promptText, opts) {
      opts = opts || {};
      var raw = String(promptText || '');
      if (!raw.trim()) {
        return { changed: false, isMultiRole: false, prompt: raw, negativeToAdd: '', matches: [] };
      }

      var isMultiRole = /Scene\s+Composition\s*:/i.test(raw) && /Character\s+\d+\s+Prompt\s*:/i.test(raw);
      if (!isMultiRole) {
        if (isFlatMultiPersonPrompt(raw)) {
          return applyFlatMultiPersonLocks(raw, opts);
        }
        var single = applyToSingleSegment(raw, opts);
        return {
          changed: single.changed,
          isMultiRole: false,
          prompt: single.prompt,
          negativeToAdd: single.negativeToAdd,
          matches: single.matches
        };
      }

      // 分角色解析：按分号拆段，严格按 Character N 隔离，防止多人同框串色
      var parts = raw.split(';');
      var kv = [];
      for (var i = 0; i < parts.length; i++) {
        var seg = parts[i].trim();
        if (!seg) continue;
        var colonIdx = seg.indexOf(':');
        if (colonIdx === -1) {
          kv.push({ key: null, raw: seg });
        } else {
          kv.push({
            key: seg.slice(0, colonIdx).trim(),
            value: seg.slice(colonIdx + 1).trim()
          });
        }
      }

      var allMatches = [];
      var changedAny = false;
      var ucAdditions = Object.create(null);

      for (var j = 0; j < kv.length; j++) {
        if (!kv[j].key) continue;
        var m = kv[j].key.match(/^Character\s+(\d+)\s+Prompt$/i);
        if (!m) continue;
        var slotId = m[1];
        var res = applyToSingleSegment(kv[j].value, opts);
        if (res.matches.length > 0) {
          for (var k = 0; k < res.matches.length; k++) {
            res.matches[k].slot = 'Character ' + slotId;
            allMatches.push(res.matches[k]);
          }
        }
        if (res.changed) {
          kv[j].value = res.prompt;
          changedAny = true;
        }
        if (res.negativeToAdd) {
          ucAdditions[slotId] = res.negativeToAdd;
        }
      }

      // 将各槽位防漂移负向词合并到对应 Character N UC
      var existingUcSlots = Object.create(null);
      for (var u = 0; u < kv.length; u++) {
        if (!kv[u].key) continue;
        var mu = kv[u].key.match(/^Character\s+(\d+)\s+UC$/i);
        if (!mu) continue;
        var sid = mu[1];
        existingUcSlots[sid] = true;
        if (ucAdditions[sid]) {
          var mergedUc = dedupeTags([kv[u].value, ucAdditions[sid]]);
          if (mergedUc !== kv[u].value) {
            kv[u].value = mergedUc;
            changedAny = true;
          }
        }
      }

      // 若原分角色文本没有 Character N UC 字段，则紧跟 Character N Prompt 后补上
      var rebuilt = [];
      for (var r = 0; r < kv.length; r++) {
        var item = kv[r];
        if (!item.key) {
          rebuilt.push(item.raw);
          continue;
        }
        rebuilt.push(item.key + ': ' + item.value);
        var mp = item.key.match(/^Character\s+(\d+)\s+Prompt$/i);
        if (mp && ucAdditions[mp[1]] && !existingUcSlots[mp[1]]) {
          rebuilt.push('Character ' + mp[1] + ' UC: ' + ucAdditions[mp[1]]);
          changedAny = true;
        }
      }

      return {
        changed: changedAny,
        isMultiRole: true,
        prompt: rebuilt.join('; '),
        negativeToAdd: '',
        matches: allMatches
      };
    }

    function applyToMessageText(messageText, opts) {
      opts = opts || {};
      var startTag = opts.startTag || 'image###';
      var endTag = opts.endTag || '###';
      var src = String(messageText || '');
      if (!src || src.indexOf(startTag) === -1) {
        return { changed: false, text: src, matches: [] };
      }

      var blocks = findValidImageBlocks(src, startTag, endTag);
      if (blocks.length === 0) {
        return { changed: false, text: src, matches: [] };
      }

      var allMatches = [];
      var changed = false;
      var outParts = [];
      var cursor = 0;

      for (var i = 0; i < blocks.length; i++) {
        var blk = blocks[i];
        outParts.push(src.slice(cursor, blk.start));

        var beforeRaw = src.slice(0, blk.start);
        var prevBlkEnd = i > 0 ? blocks[i - 1].end : 0;
        var currentBeatNarrative = stripMetaNoise(src.slice(prevBlkEnd, blk.start));
        // 剥离此前已识别的合法生图块与思考/元数据噪声，仅保留真实叙事正文供单女反推
        var beforeNarrative = stripMetaNoise(beforeRaw);
        var prevBlocks = findValidImageBlocks(beforeNarrative, startTag, endTag);
        if (prevBlocks.length > 0) {
          var cleanBuf = [];
          var pCur = 0;
          for (var p = 0; p < prevBlocks.length; p++) {
            cleanBuf.push(beforeNarrative.slice(pCur, prevBlocks[p].start));
            pCur = prevBlocks[p].end;
          }
          cleanBuf.push(beforeNarrative.slice(pCur));
          beforeNarrative = cleanBuf.join(' ');
        }

        var blockOpts = Object.assign({}, opts, { contextText: (currentBeatNarrative || beforeNarrative).slice(-600) });
        var directHits = findMatchesInText(blk.inner, blockOpts);
        if (directHits.length === 0) {
          // 优先仅用“上一张图之后到本图之前”的当前拍正文反推，避免被上一拍出场角色稀释
          var inferred = inferCharacterFromContext(blk.inner, currentBeatNarrative, blockOpts);
          if (!inferred) {
            inferred = inferCharacterFromContext(blk.inner, beforeNarrative, blockOpts);
          }
          if (inferred) blockOpts.inferredHit = inferred;
        }

        var res = applyLocksToPrompt(blk.inner, blockOpts);
        if (res.matches.length > 0) allMatches = allMatches.concat(res.matches);
        if (res.changed) {
          changed = true;
          outParts.push(startTag + res.prompt + endTag);
        } else {
          outParts.push(src.slice(blk.start, blk.end));
        }
        cursor = blk.end;
      }

      outParts.push(src.slice(cursor));
      return { changed: changed, text: outParts.join(''), matches: allMatches };
    }

    // 非破坏性写入智绘姬扩展配置（仅触碰 [万界锁定] 命名空间）
    function syncToChatu8Settings(c8Settings) {
      if (!c8Settings || typeof c8Settings !== 'object') return { synced: 0 };
      if (!c8Settings.characterPresets || typeof c8Settings.characterPresets !== 'object') {
        c8Settings.characterPresets = {};
      }
      if (!c8Settings.outfitPresets || typeof c8Settings.outfitPresets !== 'object') {
        c8Settings.outfitPresets = {};
      }

      var commonId = c8Settings.characterCommonPresetId || '默认通用角色列表';
      if (!c8Settings.characterCommonPresets || typeof c8Settings.characterCommonPresets !== 'object') {
        c8Settings.characterCommonPresets = {};
      }
      if (!c8Settings.characterCommonPresets[commonId]) {
        c8Settings.characterCommonPresets[commonId] = { characters: [] };
      }
      if (!Array.isArray(c8Settings.characterCommonPresets[commonId].characters)) {
        c8Settings.characterCommonPresets[commonId].characters = [];
      }

      var commonList = c8Settings.characterCommonPresets[commonId].characters;
      var chars = listCharacters();
      var synced = 0;

      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        var baseKey = PREFIX + ch.nameCN;
        var defaultKey = PREFIX + ch.nameCN + '·默认';
        var outfitKey = PREFIX + ch.nameCN + '·' + (ch.defaultOutfit && ch.defaultOutfit.name || '经典服装');

        var aliasCN = (Array.isArray(ch.aliases) ? ch.aliases.filter(function (a) { return !isAsciiAlias(a); }) : [ch.nameCN]).join('|') || ch.nameCN;
        var aliasEN = (Array.isArray(ch.aliases) ? ch.aliases.filter(function (a) { return isAsciiAlias(a); }) : [ch.nameEN]).join('|') || ch.nameEN;

        var appCore = String(ch.appearance && ch.appearance.core || '').trim();
        var appBody = String(ch.appearance && ch.appearance.body || '').trim();
        var appNeg = String(ch.appearance && ch.appearance.negative || '').trim();
        var outUpper = String(ch.defaultOutfit && ch.defaultOutfit.upper || '').trim();
        var outLower = String(ch.defaultOutfit && ch.defaultOutfit.lower || '').trim();
        var outNeg = String(ch.defaultOutfit && ch.defaultOutfit.negative || '').trim();

        // 1) 换装 / NSFW 专用角色预设（仅外貌 + 外貌防漂移负向，绝不强行穿回礼裙）
        c8Settings.characterPresets[baseKey] = {
          nameCN: baseKey + '|' + aliasCN,
          nameEN: aliasEN,
          characterTraits: '',
          facialFeatures: appCore,
          facialFeaturesBack: appCore,
          upperBodySFW: appBody,
          upperBodySFWBack: appBody,
          fullBodySFW: '',
          fullBodySFWBack: '',
          upperBodyNSFW: appBody,
          upperBodyNSFWBack: appBody,
          fullBodyNSFW: '',
          fullBodyNSFWBack: '',
          negative: appNeg,
          outfits: [outfitKey],
          _shnLocked: true,
          _shnLockedVersion: ch.lockedVersion || 'v1'
        };

        // 2) 常态默认角色预设（带全套外貌 + 服装防漂移负向，配合服装预设使用）
        c8Settings.characterPresets[defaultKey] = {
          nameCN: defaultKey,
          nameEN: defaultKey,
          characterTraits: '',
          facialFeatures: appCore,
          facialFeaturesBack: appCore,
          upperBodySFW: appBody,
          upperBodySFWBack: appBody,
          fullBodySFW: '',
          fullBodySFWBack: '',
          upperBodyNSFW: appBody,
          upperBodyNSFWBack: appBody,
          fullBodyNSFW: '',
          fullBodyNSFWBack: '',
          negative: dedupeTags([appNeg, outNeg]),
          outfits: [outfitKey],
          _shnLocked: true,
          _shnLockedVersion: ch.lockedVersion || 'v1'
        };

        // 3) 独立默认经典服装预设
        c8Settings.outfitPresets[outfitKey] = {
          nameCN: outfitKey,
          nameEN: outfitKey,
          upperBody: outUpper,
          upperBodyBack: outUpper,
          fullBody: outLower,
          fullBodyBack: outLower,
          _shnLocked: true
        };

        // 4) 注册到通用角色列表（非破坏性追加，不覆盖玩家原列表）
        [baseKey, defaultKey].forEach(function (k) {
          var exists = commonList.some(function (item) {
            return item === k || (item && item.characterPresetName === k);
          });
          if (!exists) commonList.push(k);
        });

        synced++;
      }

      return { synced: synced, prefix: PREFIX };
    }

    return {
      version: VERSION,
      prefix: PREFIX,
      getRegistry: getRegistry,
      setRegistry: setRegistry,
      listCharacters: listCharacters,
      resolveCharacter: resolveCharacter,
      detectSceneMode: detectSceneMode,
      findMatchesInText: findMatchesInText,
      getTagsForCharacter: getTagsForCharacter,
      applyLocksToPrompt: applyLocksToPrompt,
      applyToMessageText: applyToMessageText,
      syncToChatu8Settings: syncToChatu8Settings
    };
  }

  // Node.js 环境导出（供单测与本机工具直接复用）
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      VERSION: VERSION,
      PREFIX: PREFIX,
      FALLBACK_REGISTRY: FALLBACK_REGISTRY,
      createEngine: createEngine
    };
  }

  // 浏览器 / SillyTavern 酒馆助手运行环境挂载
  if (typeof window !== 'undefined') {
    var helperWindow = window;
    var hostWindow = (function resolveHost() {
      var cur = window;
      try {
        for (var i = 0; i < 4; i++) {
          if (!cur.parent || cur.parent === cur) break;
          void cur.parent.document.body;
          cur = cur.parent;
        }
      } catch (_) {}
      return cur;
    })();

    var prev = helperWindow[RUNTIME_KEY] || hostWindow[RUNTIME_KEY];
    if (prev && typeof prev.destroy === 'function') {
      try { prev.destroy('replace'); } catch (_) {}
    }

    var engine = createEngine(FALLBACK_REGISTRY);
    var listeners = [];
    var destroyed = false;

    function getSTContext() {
      try {
        var st = hostWindow.SillyTavern || helperWindow.SillyTavern;
        return st && typeof st.getContext === 'function' ? st.getContext() : null;
      } catch (_) {
        return null;
      }
    }

    function getChatu8Settings() {
      var ctx = getSTContext();
      return ctx && ctx.extensionSettings ? ctx.extensionSettings['st-chatu8'] : null;
    }

    function syncNow() {
      var c8 = getChatu8Settings();
      if (!c8) return { synced: 0, reason: 'no_chatu8' };
      return engine.syncToChatu8Settings(c8);
    }

    function readActiveFemalesFromST() {
      try {
        var ctx = getSTContext();
        if (!ctx || !Array.isArray(ctx.chat)) return [];
        for (var i = ctx.chat.length - 1; i >= 0; i--) {
          var m = ctx.chat[i];
          var sv = m && m.variables && m.variables[m.swipe_id || 0];
          var sd = sv && sv.stat_data;
          if (sd && sd['当前在场互动女性'] && typeof sd['当前在场互动女性'] === 'object') {
            return Object.keys(sd['当前在场互动女性']).filter(Boolean);
          }
        }
      } catch (_) {}
      return [];
    }

    function syncDynamicPromptGuard() {
      try {
        var injectFn = typeof helperWindow.injectPrompts === 'function' ? helperWindow.injectPrompts : (typeof hostWindow.injectPrompts === 'function' ? hostWindow.injectPrompts : null);
        var uninjectFn = typeof helperWindow.uninjectPrompts === 'function' ? helperWindow.uninjectPrompts : (typeof hostWindow.uninjectPrompts === 'function' ? hostWindow.uninjectPrompts : null);
        if (!injectFn || !uninjectFn) return;
        var active = readActiveFemalesFromST();
        var lockedInScene = [];
        for (var i = 0; i < active.length; i++) {
          var ch = engine.resolveCharacter(active[i]);
          if (ch && !lockedInScene.some(function (x) { return x.id === ch.id; })) {
            lockedInScene.push(ch);
          }
        }
        if (lockedInScene.length === 0) {
          try { uninjectFn([PROMPT_GUARD_ID]); } catch (_) {}
          return;
        }
        var names = lockedInScene.map(function (c) { return c.nameCN + '(' + c.nameEN + ')'; }).join('、');
        var guardText = '[万界角色外貌锁定护栏] 当前在场已锁形象角色：' + names + '。输出 image###...###（含 FilmMaster/智绘姬）时，必须在 Tag 区或对应人物分句写上对应英文角色名；常态不得改写其发色/瞳色/经典服饰，仅换装/半脱或 NSFW 写对应服装/裸态；若为千仞雪男装伪装「雪清河」，务必写 1boy, xue qinghe 且禁套千仞雪女装；严禁在 <ta_plan>/<think>/正文叙事中出现裸 image### 或 ### 字符（仅允许作为完整生图块起止标记）。';
        injectFn([{
          id: PROMPT_GUARD_ID,
          position: 'in_chat',
          depth: 0,
          should_scan: false,
          role: 'system',
          content: guardText
        }]);
      } catch (_) {}
    }

    function handleMessageEvent(mesId) {
      if (destroyed) return;
      try {
        var ctx = getSTContext();
        if (!ctx || !Array.isArray(ctx.chat)) return;
        var idx = typeof mesId === 'number' ? mesId : ctx.chat.length - 1;
        var msg = ctx.chat[idx];
        if (!msg || msg.is_user || typeof msg.mes !== 'string') return;

        var c8 = getChatu8Settings();
        var startTag = (c8 && c8.startTag) || 'image###';
        var endTag = (c8 && c8.endTag) || '###';
        if (msg.mes.indexOf(startTag) === -1) return;

        if (c8) engine.syncToChatu8Settings(c8);
        var outputMode = c8 ? 'chatu8_placeholder' : 'expand';
        var activeFemales = readActiveFemalesFromST();
        var res = engine.applyToMessageText(msg.mes, {
          startTag: startTag,
          endTag: endTag,
          outputMode: outputMode,
          activeFemales: activeFemales
        });
        if (res.changed) {
          msg.mes = res.text;
        }
        syncDynamicPromptGuard();
      } catch (err) {
        if (hostWindow.console && hostWindow.console.warn) {
          hostWindow.console.warn('[sc16_char_lock] handleMessageEvent error:', err);
        }
      }
    }

    var delayedCheckTimer = null;
    function scheduleDelayedRecheck(mesId) {
      if (destroyed) return;
      if (delayedCheckTimer) clearTimeout(delayedCheckTimer);
      // 兼容 FilmMaster DNA Manager（约 400ms 延迟定时改写），550ms 后做一次幂等复检
      delayedCheckTimer = setTimeout(function () {
        delayedCheckTimer = null;
        handleMessageEvent(mesId);
      }, 550);
    }

    function bindEvents() {
      var ctx = getSTContext();
      var et = ctx && (ctx.event_types || ctx.eventTypes);
      if (!ctx || !ctx.eventSource || !et) return;
      var es = ctx.eventSource;
      var targets = [
        et.MESSAGE_RECEIVED,
        et.MESSAGE_UPDATED,
        et.MESSAGE_EDITED,
        et.MESSAGE_SWIPED,
        et.CHARACTER_MESSAGE_RENDERED
      ].filter(Boolean);
      targets.forEach(function (evName) {
        var fn = function (mesId) {
          handleMessageEvent(mesId);
          if (evName === et.MESSAGE_RECEIVED || evName === et.MESSAGE_UPDATED) {
            scheduleDelayedRecheck(mesId);
          }
        };
        if (typeof es.makeFirst === 'function') {
          es.makeFirst(evName, fn);
        } else {
          es.on(evName, fn);
        }
        listeners.push({ es: es, evName: evName, fn: fn });
      });
      if (et.GENERATION_STARTED) {
        var genFn = function () { syncDynamicPromptGuard(); };
        es.on(et.GENERATION_STARTED, genFn);
        listeners.push({ es: es, evName: et.GENERATION_STARTED, fn: genFn });
      }
      if (et.CHAT_CHANGED) {
        var syncFn = function () { syncNow(); syncDynamicPromptGuard(); };
        es.on(et.CHAT_CHANGED, syncFn);
        listeners.push({ es: es, evName: et.CHAT_CHANGED, fn: syncFn });
      }
    }

    function fetchCloudRegistry() {
      if (typeof fetch !== 'function') return;
      var idx = 0;
      function tryNext() {
        if (destroyed || idx >= LOCK_CDN_URLS.length) return;
        var url = LOCK_CDN_URLS[idx++];
        fetch(url, { cache: 'no-cache' })
          .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(function (data) {
            if (destroyed || !data || !data.characters) return;
            engine.setRegistry(data);
            syncNow();
          })
          .catch(function () { tryNext(); });
      }
      tryNext();
    }

    function destroy() {
      destroyed = true;
      if (delayedCheckTimer) { clearTimeout(delayedCheckTimer); delayedCheckTimer = null; }
      try {
        var uninjectFn = typeof helperWindow.uninjectPrompts === 'function' ? helperWindow.uninjectPrompts : (typeof hostWindow.uninjectPrompts === 'function' ? hostWindow.uninjectPrompts : null);
        if (uninjectFn) uninjectFn([PROMPT_GUARD_ID]);
      } catch (_) {}
      for (var i = 0; i < listeners.length; i++) {
        try {
          var l = listeners[i];
          if (l.es && typeof l.es.removeListener === 'function') {
            l.es.removeListener(l.evName, l.fn);
          }
        } catch (_) {}
      }
      listeners = [];
    }

    var bridge = {
      version: VERSION,
      getRegistry: engine.getRegistry,
      setRegistry: function (r) { var out = engine.setRegistry(r); syncNow(); return out; },
      listCharacters: engine.listCharacters,
      resolveCharacter: engine.resolveCharacter,
      detectSceneMode: engine.detectSceneMode,
      getTagsForCharacter: engine.getTagsForCharacter,
      applyLocksToPrompt: engine.applyLocksToPrompt,
      applyToMessageText: engine.applyToMessageText,
      syncToChatu8: syncNow
    };

    var runtime = { version: VERSION, destroy: destroy, bridge: bridge };
    helperWindow[RUNTIME_KEY] = runtime;
    helperWindow[BRIDGE_KEY] = bridge;
    try {
      hostWindow[RUNTIME_KEY] = runtime;
      hostWindow[BRIDGE_KEY] = bridge;
    } catch (_) {}

    syncNow();
    bindEvents();
    fetchCloudRegistry();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
