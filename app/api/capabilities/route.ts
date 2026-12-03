export function GET() {
  return new Response("The capabilities deck has been retired. Visit /capabilities/ for current studio skills.", {status:410,headers:{"X-Robots-Tag":"noindex","Cache-Control":"no-store"}});
}
