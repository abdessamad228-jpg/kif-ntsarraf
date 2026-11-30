# Kif Natsarraf? (كيف أتصرف؟)

A daily decision game for Pi Network. One real-life scenario a day: you pick how you would act, get a short verdict, and build a streak. Arabic first (RTL, fully vocalized), with Darija, English, French and Indonesian. Dark navy and gold, mobile-first, no accounts needed to play.

Built for the Pi Next Hackathon.

## Demo

- Video: https://youtube.com/shorts/RMF_Fla2bBc
- Live app (Mainnet): https://kif-ntsarraf.netlify.app
- Testnet version: https://shiny-torte-db4ec7.netlify.app
- Privacy policy: https://kif-ntsarraf.netlify.app/privacy.html
- Terms: https://kif-ntsarraf.netlify.app/terms.html

## How it works

- Static frontend in vanilla HTML/CSS/JS (`index.html`, `app.js`, `i18n.js`, `scenarios*.js`). No build step.
- The Pi SDK (`sdk.minepi.com/pi-sdk.js`) signs the player in inside Pi Browser. Outside Pi Browser the app runs as a guest.
- Netlify Functions (`netlify/functions/`) hold the server-side Pi logic:
  - `claim` sends a small Testnet thank-you payment (App-to-User) once per wallet, capped. Disabled on Mainnet.
  - `incomplete` finishes or cancels an unfinished User-to-App payment, only the payer's own.
  - `me` verifies a Pi access token server-side.
- Secrets live only in Netlify environment variables, never in this repo: `PI_API_KEY`, `PI_WALLET_SEED`, plus `PI_NETWORK` (`testnet`/`mainnet`) and `MAX_CLAIMS`.

## Development

```sh
npm install
npm test          # unit tests for the payment logic (mocked Pi API)
netlify dev       # serve locally with functions
```

State is kept in the browser (`localStorage`, key `kn_state_v2`). Append `?dev=1&reset=1` to replay today's scenario while testing.
