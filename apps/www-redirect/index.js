// www bilan yozilgan manzilni asosiy domenga olib boradi: yo'l va so'rov qismi saqlanadi,
// 301 esa qidiruv tizimiga ikkisi bitta sayt ekanini bildiradi.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "saidmurod.com";
    url.port = "";
    return Response.redirect(url.href, 301);
  },
};
