import { anyOf, char, charIn, charNotIn, createRegExp, digit, exactly, oneOrMore } from "magic-regexp";

export const regexContent = /(?<fx>{[^{]*})|(?<txt>{*[^{]*)/g;

export const regexText = /^[^\\]+/g;

export const regexRomaji = /(?<sil>(?:sha|shi|shu|she|sho|cha|chi|chu|che|cho|tsu|kya|kyi|kyu|kye|kyo|gya|gyi|gyu|gye|gyo|sya|syu|syi|sye|syo|zya|zyu|zyi|zye|zyo|jya|jyu|jyi|jye|jyo|tya|tyi|tyu|tye|tyo|dya|dyi|dyu|dye|dyo|nya|nyi|nyu|nye|nyo|hya|hyi|hyu|hye|hyo|fya|fyi|fyu|fye|fyo|dzu|bya|byi|byu|bye|byo|pya|pyi|pyu|pye|pyo|mya|myi|myu|mye|myo|rya|ryi|ryu|rye|ryo|vya|vyi|vyu|vye|vyo|ka|ki|ku|ke|ko|ga|gi|gu|ge|go|sa|su|si|se|so|za|zu|zi|ze|zo|ja|ju|ji|je|jo|ta|ti|tu|te|to|da|di|du|de|do|na|ni|nu|ne|no|ha|hi|hu|he|ho|fa|fi|fu|fe|fo|ba|bi|bu|be|bo|pa|pi|pu|pe|po|ma|mi|mu|me|mo|ya|yi|yu|ye|yo|ra|ri|ru|re|ro|wa|wo|va|vi|vu|ve|vo|a|i|u|e|o|n|t)[^a-zA-Z\d\s:]*\s?)/g;

// Dialogue: 0,0:00:00.00,0:00:05.00,Default,actor,1,2,3,fx,TEXT
// Comment: 0,0:00:00.00,0:00:05.00,Default,actor,1,2,3,fx,{\pos(182,421)}LINEA 1

const reTime =
    // 0:
    oneOrMore(digit).and(exactly(":"))
        // 00:00
        .and(digit.times(2)).and(exactly(":"))
        // 00.00
        .and(digit.times(2)).and(exactly(".")).and(digit.times(2));

const reTimeParts = oneOrMore(digit).groupedAs("h")
    .and(exactly(":"))
    .and(digit.times.between(1, 2).groupedAs("m"))
    .and(exactly(":"))
    .and(digit.times.between(1, 2).and(exactly(".").and(digit.times.between(1, 2)).optionally()).groupedAs("s"));

export const regexTimeParts = createRegExp(reTimeParts) satisfies RegExp;

const reExponentNumber = exactly("-").optionally().groupedAs("sign").at.lineStart()
    .and(digit.groupedAs("lead"))
    .and(exactly(".").and(oneOrMore(digit).groupedAs("rest")).optionally())
    .and(exactly("e"))
    .and(charIn("+-").and(oneOrMore(digit)).groupedAs("exponent").at.lineEnd());

export const regexExponentNumber = createRegExp(reExponentNumber) satisfies RegExp;

const reLine =
    anyOf("Dialogue", "Comment").groupedAs("type").at.lineStart()
        .and(exactly(": "))
        .and(oneOrMore(digit).optionally().groupedAs("layer"))
        .and(exactly(","))
        .and(reTime.optionally().groupedAs("start"))
        .and(exactly(","))
        .and(reTime.optionally().groupedAs("end"))
        .and(exactly(","))
        .and(oneOrMore(charNotIn(",").optionally()).groupedAs("style"))
        .and(exactly(","))
        .and(oneOrMore(charNotIn(",")).optionally().groupedAs("actor"))
        .and(exactly(","))
        .and(oneOrMore(digit).optionally().groupedAs("marginLeft"))
        .and(exactly(","))
        .and(oneOrMore(digit).optionally().groupedAs("marginRight"))
        .and(exactly(","))
        .and(oneOrMore(digit).optionally().groupedAs("marginVertical"))
        .and(exactly(","))
        .and(oneOrMore(charNotIn(",")).optionally().groupedAs("effect"))
        .and(exactly(","))
        .and(oneOrMore(char).optionally().groupedAs("content"))
    ;

export const regexLine = createRegExp(reLine) satisfies RegExp;

const reInt = exactly("-").optionally().and(oneOrMore(digit));

const reFloat = reInt.and(exactly(".").and(oneOrMore(digit)).optionally());

const reA = exactly("\\").and("a").and(reFloat.groupedAs("a_value"));

export const regexA = createRegExp(reA.at.lineStart()) satisfies RegExp;

const reHexDigit = charIn("0123456789abcdefABCDEF");

const reColorHexDigits = reHexDigit.times.between(1, 6);

const reColorBGR = exactly("&H")
    .and(reColorHexDigits.groupedAs("color_bgr").notBefore(reHexDigit))
    .and(exactly("&").optionally());

const reColor = exactly("\\c&H")
    .and(reColorHexDigits.groupedAs("color_hex").notBefore(reHexDigit))
    .and(exactly("&").optionally());

const reColor1 = exactly("\\1c&H")
    .and(reColorHexDigits.groupedAs("color1_hex").notBefore(reHexDigit))
    .and(exactly("&").optionally());

const reColor2 = exactly("\\2c&H")
    .and(reColorHexDigits.groupedAs("color2_hex").notBefore(reHexDigit))
    .and(exactly("&").optionally());

const reColor3 = exactly("\\3c&H")
    .and(reColorHexDigits.groupedAs("color3_hex").notBefore(reHexDigit))
    .and(exactly("&").optionally());

const reColor4 = exactly("\\4c&H")
    .and(reColorHexDigits.groupedAs("color4_hex").notBefore(reHexDigit))
    .and(exactly("&").optionally());

export const regexColorBGR = createRegExp(reColorBGR) satisfies RegExp;

export const regexColor = createRegExp(reColor.at.lineStart()) satisfies RegExp;

export const regexColor1 = createRegExp(reColor1.at.lineStart()) satisfies RegExp;

export const regexColor2 = createRegExp(reColor2.at.lineStart()) satisfies RegExp;

export const regexColor3 = createRegExp(reColor3.at.lineStart()) satisfies RegExp;

export const regexColor4 = createRegExp(reColor4.at.lineStart()) satisfies RegExp;

const reAlpha = exactly("\\").and("alpha").and(oneOrMore(charNotIn("\\")).groupedAs("alpha_value"));

export const regexAlpha = createRegExp(reAlpha.at.lineStart()) satisfies RegExp;

const reAlpha1 = exactly("\\").and("1a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha1_value"));

export const regexAlpha1 = createRegExp(reAlpha1.at.lineStart()) satisfies RegExp;

const reAlpha2 = exactly("\\").and("2a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha2_value"));

export const regexAlpha2 = createRegExp(reAlpha2.at.lineStart()) satisfies RegExp;

const reAlpha3 = exactly("\\").and("3a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha3_value"));

export const regexAlpha3 = createRegExp(reAlpha3.at.lineStart()) satisfies RegExp;

const reAlpha4 = exactly("\\").and("4a").and(oneOrMore(charNotIn("\\")).groupedAs("alpha4_value"));

export const regexAlpha4 = createRegExp(reAlpha4.at.lineStart()) satisfies RegExp;

const reKLowerCase = exactly("\\").and("k").and(reFloat.groupedAs("k_lower_case_value"));

export const regexKLowerCase = createRegExp(reKLowerCase.at.lineStart()) satisfies RegExp;

const reKUpperCase = exactly("\\").and("K").and(reFloat.groupedAs("k_upper_case_value"));

export const regexKUpperCase = createRegExp(reKUpperCase.at.lineStart()) satisfies RegExp;

const reKf = exactly("\\").and("kf").and(reFloat.groupedAs("kf_value"));

export const regexKf = createRegExp(reKf.at.lineStart()) satisfies RegExp;

const reKo = exactly("\\").and("ko").and(reFloat.groupedAs("ko_value"));

export const regexKo = createRegExp(reKo.at.lineStart()) satisfies RegExp;

const reQ = exactly("\\").and("q").and(reFloat.groupedAs("q_value"));

export const regexQ = createRegExp(reQ.at.lineStart()) satisfies RegExp;

const reS = exactly("\\").and("s").and(reFloat.groupedAs("s_value"));

export const regexS = createRegExp(reS.at.lineStart()) satisfies RegExp;

const reU = exactly("\\").and("u").and(reFloat.groupedAs("u_value"));

export const regexU = createRegExp(reU.at.lineStart()) satisfies RegExp;

const reR = exactly("\\").and("r").and(oneOrMore(charNotIn("\\")).optionally().groupedAs("r_value"));

export const regexR = createRegExp(reR.at.lineStart()) satisfies RegExp;

const reFe = exactly("\\").and("fe").and(reFloat.groupedAs("fe_value"));

export const regexFe = createRegExp(reFe.at.lineStart()) satisfies RegExp;

const reFn = exactly("\\").and("fn").and(oneOrMore(charNotIn("\\")).groupedAs("fn_value"));

export const regexFn = createRegExp(reFn.at.lineStart()) satisfies RegExp;

const reP = exactly("\\").and("p").and(reFloat.groupedAs("p_value"));

export const regexP = createRegExp(reP.at.lineStart()) satisfies RegExp;

const rePbo = exactly("\\").and("pbo").and(reFloat.groupedAs("pbo_value"));

export const regexPbo = createRegExp(rePbo.at.lineStart()) satisfies RegExp;

const reAn = exactly("\\").and("an").and(reFloat.groupedAs("an_value"));

export const regexAn = createRegExp(reAn.at.lineStart()) satisfies RegExp;

const reB = exactly("\\").and("b").and(reFloat.groupedAs("b_value"));

export const regexB = createRegExp(reB.at.lineStart()) satisfies RegExp;

const reBe = exactly("\\").and("be").and(reFloat.groupedAs("be_value"));

export const regexBe = createRegExp(reBe.at.lineStart()) satisfies RegExp;

const reBlur = exactly("\\").and("blur").and(reFloat.groupedAs("blur_value"));

export const regexBlur = createRegExp(reBlur.at.lineStart()) satisfies RegExp;

const reBord = exactly("\\").and("bord").and(reFloat.groupedAs("bord_value"));

export const regexBord = createRegExp(reBord.at.lineStart()) satisfies RegExp;

const reXbord = exactly("\\").and("xbord").and(reFloat.groupedAs("xbord_value"));

export const regexXbord = createRegExp(reXbord.at.lineStart()) satisfies RegExp;

const reYbord = exactly("\\").and("ybord").and(reFloat.groupedAs("ybord_value"));

export const regexYbord = createRegExp(reYbord.at.lineStart()) satisfies RegExp;

const reShad = exactly("\\").and("shad").and(reFloat.groupedAs("shad_value"));

export const regexShad = createRegExp(reShad.at.lineStart()) satisfies RegExp;

const reXshad = exactly("\\").and("xshad").and(reFloat.groupedAs("xshad_value"));

export const regexXshad = createRegExp(reXshad.at.lineStart()) satisfies RegExp;

const reYshad = exactly("\\").and("yshad").and(reFloat.groupedAs("yshad_value"));

export const regexYshad = createRegExp(reYshad.at.lineStart()) satisfies RegExp;

const reFax = exactly("\\").and("fax").and(reFloat.groupedAs("fax_value"));

export const regexFax = createRegExp(reFax.at.lineStart()) satisfies RegExp;

const reFay = exactly("\\").and("fay").and(reFloat.groupedAs("fay_value"));

export const regexFay = createRegExp(reFay.at.lineStart()) satisfies RegExp;

const reFscx = exactly("\\").and("fscx").and(reFloat.groupedAs("fscx_value"));

export const regexFscx = createRegExp(reFscx.at.lineStart()) satisfies RegExp;

const reFscy = exactly("\\").and("fscy").and(reFloat.groupedAs("fscy_value"));

export const regexFscy = createRegExp(reFscy.at.lineStart()) satisfies RegExp;

const reFsp = exactly("\\").and("fsp").and(reFloat.groupedAs("fsp_value"));

export const regexFsp = createRegExp(reFsp.at.lineStart()) satisfies RegExp;

const reFr = exactly("\\").and("fr").and(reFloat.groupedAs("fr_value"));

export const regexFr = createRegExp(reFr.at.lineStart()) satisfies RegExp;

const reFrx = exactly("\\").and("frx").and(reFloat.groupedAs("frx_value"));

export const regexFrx = createRegExp(reFrx.at.lineStart()) satisfies RegExp;

const reFry = exactly("\\").and("fry").and(reFloat.groupedAs("fry_value"));

export const regexFry = createRegExp(reFry.at.lineStart()) satisfies RegExp;

const reFrz = exactly("\\").and("frz").and(reFloat.groupedAs("frz_value"));

export const regexFrz = createRegExp(reFrz.at.lineStart()) satisfies RegExp;

const reI = exactly("\\").and("i").and(exactly("1").or("0").groupedAs("i_value"));

export const regexI = createRegExp(reI.at.lineStart()) satisfies RegExp;

const reFs = exactly("\\").and("fs").and(reFloat.groupedAs("fs_value"));

export const regexFs = createRegExp(reFs.at.lineStart()) satisfies RegExp;

const rePos = exactly("\\").and("pos").and(exactly("(")).and(reFloat.groupedAs("pos_x")).and(exactly(",")).and(reFloat.groupedAs("pos_y")).and(exactly(")"));

export const regexPos = createRegExp(rePos.at.lineStart()) satisfies RegExp;

const reOrg = exactly("\\").and("org").and(exactly("(")).and(reFloat.groupedAs("org_x")).and(exactly(",")).and(reFloat.groupedAs("org_y")).and(exactly(")"));

export const regexOrg = createRegExp(reOrg.at.lineStart()) satisfies RegExp;

const reFad = exactly("\\").and("fad").and(exactly("(")).and(reFloat.groupedAs("in")).and(exactly(",")).and(reFloat.groupedAs("out")).and(exactly(")"));

export const regexFad = createRegExp(reFad.at.lineStart()) satisfies RegExp;

const reFade = exactly("\\").and("fade").and(exactly("(")).and(reFloat.groupedAs("fade_alpha1")).and(exactly(",")).and(reFloat.groupedAs("fade_alpha2")).and(exactly(",")).and(reFloat.groupedAs("fade_alpha3")).and(exactly(",")).and(reFloat.groupedAs("fade_t1")).and(exactly(",")).and(reFloat.groupedAs("fade_t2")).and(exactly(",")).and(reFloat.groupedAs("fade_t3")).and(exactly(",")).and(reFloat.groupedAs("fade_t4")).and(exactly(")"));

export const regexFade = createRegExp(reFade.at.lineStart()) satisfies RegExp;

const reMoveTimeArgs = exactly(",").and(reFloat.groupedAs("move_t1")).and(exactly(",")).and(reFloat.groupedAs("move_t2")).optionally();

const reMove = exactly("\\").and("move").and(exactly("(")).and(reFloat.groupedAs("move_x1")).and(exactly(",")).and(reFloat.groupedAs("move_y1")).and(exactly(",")).and(reFloat.groupedAs("move_x2")).and(exactly(",")).and(reFloat.groupedAs("move_y2")).and(reMoveTimeArgs).and(exactly(")"));

export const regexMove = createRegExp(reMove.at.lineStart()) satisfies RegExp;

const reClipRect = exactly("\\").and("clip").and(exactly("("))
    .and(reFloat.groupedAs("clip_rect_x1")).and(exactly(","))
    .and(reFloat.groupedAs("clip_rect_y1")).and(exactly(","))
    .and(reFloat.groupedAs("clip_rect_x2")).and(exactly(","))
    .and(reFloat.groupedAs("clip_rect_y2"))
    .and(exactly(")"));

const reClipVector = exactly("\\").and("clip").and(exactly("("))
    .and(reFloat.and(exactly(",")).optionally().groupedAs("clip_vector_scale"))
    .and(oneOrMore(charNotIn(")")).groupedAs("clip_vector_commands"))
    .and(exactly(")"));

const reIclipRect = exactly("\\").and("iclip").and(exactly("("))
    .and(reFloat.groupedAs("iclip_rect_x1")).and(exactly(","))
    .and(reFloat.groupedAs("iclip_rect_y1")).and(exactly(","))
    .and(reFloat.groupedAs("iclip_rect_x2")).and(exactly(","))
    .and(reFloat.groupedAs("iclip_rect_y2"))
    .and(exactly(")"));

const reIclipVector = exactly("\\").and("iclip").and(exactly("("))
    .and(reFloat.and(exactly(",")).optionally().groupedAs("iclip_vector_scale"))
    .and(oneOrMore(charNotIn(")")).groupedAs("iclip_vector_commands"))
    .and(exactly(")"));

const reClip = reClipRect.or(reClipVector);
const reIclip = reIclipRect.or(reIclipVector);

export const regexClip = createRegExp(reClip.at.lineStart()) satisfies RegExp;

export const regexIclip = createRegExp(reIclip.at.lineStart()) satisfies RegExp;

const reUnknown = exactly("\\").and(oneOrMore(charNotIn("\\")).optionally().groupedAs("unknown_value"));

export const regexUnknown = createRegExp(reUnknown.at.lineStart()) satisfies RegExp;

const unitTags = reBe
    .or(reAlpha)
    .or(reXbord)
    .or(reYbord)
    .or(reXshad)
    .or(reYshad)
    .or(reIclip)
    .or(reMove)
    .or(reBlur)
    .or(reBord)
    .or(reShad)
    .or(reFscx)
    .or(reFscy)
    .or(reFade)
    .or(reClip)
    .or(reFsp)
    .or(rePos)
    .or(reOrg)
    .or(reFad)
    .or(rePbo)
    .or(reFrx)
    .or(reFry)
    .or(reFrz)
    .or(reFax)
    .or(reFay)
    .or(reKo)
    .or(reKf)
    .or(reFr)
    .or(reFs)
    .or(reFe)
    .or(reFn)
    .or(reAn)
    .or(reColor1)
    .or(reColor2)
    .or(reColor3)
    .or(reColor4)
    .or(reAlpha1)
    .or(reAlpha2)
    .or(reAlpha3)
    .or(reAlpha4)
    .or(reColor)
    .or(reQ)
    .or(reU)
    .or(reS)
    .or(reP)
    .or(reR)
    .or(reI)
    .or(reB)
    .or(reA)
    .or(reKLowerCase)
    .or(reKUpperCase)
    .or(reUnknown);

const reTGeneral = exactly("\\").at.lineStart()
    .and("t")
    .and(exactly("("))
    .and(reFloat.groupedAs("arg1").and(exactly(",")).optionally())
    .and(reFloat.groupedAs("arg2").and(exactly(",")).optionally())
    .and(reFloat.groupedAs("arg3").and(exactly(",")).optionally())
    .and(oneOrMore(unitTags).groupedAs("tags"))
    .and(exactly(")"));

export const regexTagT = createRegExp(reTGeneral) as RegExp;
