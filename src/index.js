
const TELEGRAM_LINKS = [
  "https://t.me/Lana33679",
  "https://t.me/Lana88679",
  "https://t.me/Lana11679",
  "https://t.me/Lana22679",
  "https://t.me/Lana66679"
];

export class GlobalCounter {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", {
        status: 405
      });
    }

    if (TELEGRAM_LINKS.length === 0) {
      return new Response("No Telegram links configured", {
        status: 500
      });
    }

    try {
      const selectedLink = await this.ctx.storage.transaction(
        async (txn) => {
          const current =
            (await txn.get("counter")) ?? 0;

          const index = current % TELEGRAM_LINKS.length;
          const link = TELEGRAM_LINKS[index];

          const next =
            (current + 1) % TELEGRAM_LINKS.length;

          await txn.put("counter", next);

          return link;
        }
      );

      return Response.redirect(selectedLink, 302);

    } catch (error) {
      return new Response(
        "Worker Error: " + error.message,
        { status: 500 }
      );
    }
  }
}

export default {
  async fetch(request, env) {
    const id = env.LINK_COUNTER.idFromName("global");
    const counter = env.LINK_COUNTER.get(id);

    return counter.fetch(request);
  }
};
