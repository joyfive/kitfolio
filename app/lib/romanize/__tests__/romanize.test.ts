/* ============================================================
   한글 로마자 변환: 국어의 로마자 표기법(문화체육관광부 고시 제2014-42호) 본문 예시 대조
   ============================================================ */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { romanizeGeneral, romanizeName, romanizeNames, romanizeAddress, romanize } from "../romanize";

function same(cases: Array<[string, string]>, fn: (s: string) => string) {
  for (const [ko, roman] of cases) assert.equal(fn(ko), roman, ko);
}

const gen = (s: string) => romanizeGeneral(s);

describe("제2장 표기 일람", () => {
  test("모음: ㅢ 는 ㅣ 로 소리 나더라도 ui (광희문 Gwanghuimun)", () => {
    same([["광희문", "gwanghuimun"], ["의정부", "uijeongbu"], ["외", "oe"], ["위", "wi"], ["왜", "wae"], ["웨", "we"], ["얘", "yae"], ["예", "ye"]], gen);
  });
  test("자음: 모음 앞 g·d·b, 자음 앞·어말 k·t·p (구미 Gumi, 옥천 Okcheon, 합덕 Hapdeok, 호법 Hobeop)", () => {
    same([["구미", "gumi"], ["영동", "yeongdong"], ["백암", "baegam"], ["옥천", "okcheon"], ["합덕", "hapdeok"], ["호법", "hobeop"], ["월곶", "wolgot"], ["벚꽃", "beotkkot"], ["한밭", "hanbat"]], gen);
  });
  test("ㄹ: 모음 앞 r, 자음 앞·어말 l, ㄹㄹ 은 ll (구리 Guri, 설악 Seorak, 칠곡 Chilgok, 임실 Imsil, 울릉 Ulleung, 대관령 Daegwallyeong)", () => {
    same([["구리", "guri"], ["설악", "seorak"], ["칠곡", "chilgok"], ["임실", "imsil"], ["울릉", "ulleung"], ["대관령", "daegwallyeong"]], gen);
  });
});

describe("제3장 제1항 음운 변화", () => {
  test("자음 사이 동화", () => {
    same([["백마", "baengma"], ["신문로", "sinmunno"], ["종로", "jongno"], ["왕십리", "wangsimni"], ["별내", "byeollae"], ["신라", "silla"]], gen);
  });
  test("구개음화", () => {
    same([["해돋이", "haedoji"], ["같이", "gachi"]], gen);
  });
  test("ㅎ 받침 + ㄱ·ㄷ·ㅈ 축약 (좋고 joko, 놓다 nota)", () => {
    same([["좋고", "joko"], ["놓다", "nota"], ["낳지", "nachi"], ["많고", "manko"], ["싫다", "silta"]], gen);
  });
  test("체언에서 ㄱ·ㄷ·ㅂ 뒤 ㅎ 은 밝혀 적는다 (묵호 Mukho, 집현전 Jiphyeonjeon)", () => {
    same([["묵호", "mukho"], ["집현전", "jiphyeonjeon"]], gen);
  });
  test("된소리되기는 반영하지 않는다", () => {
    same([["압구정", "apgujeong"], ["낙동강", "nakdonggang"], ["죽변", "jukbyeon"], ["낙성대", "nakseongdae"], ["합정", "hapjeong"], ["팔당", "paldang"], ["샛별", "saetbyeol"], ["울산", "ulsan"]], gen);
  });
  test("연음과 겹받침", () => {
    same([["닭이", "dalgi"], ["앉아", "anja"], ["값이", "gapsi"], ["좋아", "joa"], ["싫어", "sireo"], ["밖에", "bakke"], ["독립", "dongnip"], ["맑게", "malge"]], gen);
  });
});

describe("제3장 제2항 붙임표 · 제3항 대문자", () => {
  const opt = (s: string) => romanizeGeneral(s, { hyphenAmbiguous: true, capitalize: true });
  test("발음 혼동 우려가 있을 때만 붙임표", () => {
    same([["중앙", "Jung-ang"], ["반구대", "Ban-gudae"], ["세운", "Se-un"], ["해운대", "Hae-undae"], ["서울", "Seoul"], ["부산", "Busan"]], opt);
  });
  test("옵션을 끄면 붙임표 없이 소문자", () => {
    assert.equal(gen("해운대"), "haeundae");
  });
  test("단어마다 첫 글자 대문자, 한글 밖의 글자는 그대로", () => {
    assert.equal(romanizeGeneral("경복궁 남산 N서울타워", { capitalize: true }), "Gyeongbokgung Namsan Nseoultawo");
    assert.equal(romanizeGeneral("속리산, 금강", { capitalize: true }), "Songnisan, Geumgang");
  });
});

describe("제3장 제4항 인명", () => {
  test("성과 이름은 띄어 쓰고 이름은 붙여 쓴다, 음절 사이 붙임표 허용", () => {
    const r = romanizeName("민용하")!;
    assert.equal(r.standard, "Min Yongha");
    assert.equal(r.hyphenated, "Min Yong-ha");
    assert.equal(romanizeName("송나리")!.standard, "Song Nari");
  });
  test("이름의 음운 변화는 반영하지 않는다 (한복남 Han Boknam, 홍빛나 Hong Bitna)", () => {
    assert.equal(romanizeName("한복남")!.standard, "Han Boknam");
    assert.equal(romanizeName("한복남")!.hyphenated, "Han Bok-nam");
    assert.equal(romanizeName("홍빛나")!.standard, "Hong Bitna");
  });
  test("두 글자 성과 띄어 쓴 성", () => {
    const r = romanizeName("남궁민수")!;
    assert.equal(r.surname, "남궁");
    assert.equal(r.standard, "Namgung Minsu");
    assert.equal(romanizeName("황 보람")!.standard, "Hwang Boram");
  });
  test("성은 표기표 그대로 + 흔히 쓰는 표기 후보", () => {
    const r = romanizeName("김철수")!;
    assert.equal(r.standard, "Gim Cheolsu");
    assert.deepEqual(r.surnameCommon, ["Kim"]);
    assert.deepEqual(romanizeName("이서연")!.surnameCommon, ["Lee", "Yi", "Rhee"]);
  });
  test("줄·쉼표로 여러 이름", () => {
    assert.deepEqual(romanizeNames("홍길동\n김민지, 박서준").map((r) => r.standard), ["Hong Gildong", "Gim Minji", "Bak Seojun"]);
  });
});

describe("제3장 제5항 행정 구역", () => {
  const addr = (s: string) => romanizeAddress(s);
  test("단위 앞 붙임표, 붙임표 앞뒤 음운 변화 미반영", () => {
    same([
      ["충청북도", "Chungcheongbuk-do"], ["제주도", "Jeju-do"], ["의정부시", "Uijeongbu-si"], ["양주군", "Yangju-gun"],
      ["도봉구", "Dobong-gu"], ["신창읍", "Sinchang-eup"], ["삼죽면", "Samjuk-myeon"], ["인왕리", "Inwang-ri"],
      ["당산동", "Dangsan-dong"], ["봉천1동", "Bongcheon 1-dong"], ["종로 2가", "Jongno 2-ga"], ["퇴계로 3가", "Toegyero 3-ga"],
    ], addr);
  });
  test("시·군·읍 생략", () => {
    assert.equal(romanizeAddress("청주시", { omitSiGunEup: true }), "Cheongju");
    assert.equal(romanizeAddress("함평군", { omitSiGunEup: true }), "Hampyeong");
    assert.equal(romanizeAddress("순창읍", { omitSiGunEup: true }), "Sunchang");
    assert.equal(romanizeAddress("도봉구", { omitSiGunEup: true }), "Dobong-gu");
  });
  test("특별시·광역시는 이름 + si", () => {
    assert.equal(romanizeAddress("서울특별시 종로구 청운동"), "Seoul-si Jongno-gu Cheongun-dong");
    assert.equal(romanizeAddress("부산광역시", { omitSiGunEup: true }), "Busan");
  });
});

describe("모드 공통", () => {
  test("romanize() 가 모드별 결과를 낸다", () => {
    assert.equal(romanize("홍길동", "name"), "Hong Gildong");
    assert.equal(romanize("제주도", "address"), "Jeju-do");
    assert.equal(romanize("종로", "general"), "jongno");
  });
});
