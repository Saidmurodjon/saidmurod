// plainArticleHtml natijasi sahifaga ekranlanmasdan qo'yiladi, shuning uchun
// xavfli HTML o'tmasligi alohida tekshiriladi.
import { expect, test } from "bun:test";
import { plainArticleHtml } from "../functions/_lib/blog";

test("matn va tuzilma qoladi, atributlar tushadi", () => {
  expect(plainArticleHtml('<h3 class="x">A &amp; B</h3><p><a href="/z">havola</a></p>')).toBe("<h3>A &amp; B</h3><p> havola </p>");
});

test("skript, hodisa atributi va noscript yopilishi o'tmaydi", () => {
  const out = plainArticleHtml(
    '<script>alert(1)</script><p onclick="x()">a</p><img src=x onerror="a>b"></noscript><svg/onload=alert(1)><pre-x>b<scr<script>ipt>',
  );
  expect(out.replace(/<\/?(p|pre)>/g, "")).not.toMatch(/[<>]/);
});
