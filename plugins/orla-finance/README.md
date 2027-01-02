# Orla Finance

Bookkeeping and accounting work for companies and people whose money sits in banks, cards, cash and crypto. Orla Finance is a back-office and payments automation platform, and this plugin brings its books into Claude.

## Start here

1. **Install the plugin and connect Orla.** In your browser, sign in or create an account. On the consent screen, choose which spaces to share, for company or personal finance.
2. **Open a new chat and type: "What can Orla do for me?"** If your books are empty, Claude says what Orla does, asks who they are for (your own money, a company, a family, a trip or club, or clients you keep books for) and takes one step at a time.
3. **Give Claude something to start with:** a bank statement (CSV, PDF or photo). Claude shows the rows it would book and why any would not. If the statement prints balances, it says whether they add up. Then it books exactly those rows after your yes. No statement? Tell Claude the last thing you paid for: what, how much, when and from which account.

Claude records each thing only after your yes.

### Connect your money

You do this in Orla, in your browser, and then ask Claude about the money.

- **Connect a bank you already have:** banks in the United States, Canada, Austria, Denmark, Estonia, Finland, France, Germany, Ireland, Italy, Latvia, Lithuania, the Netherlands, Poland, Portugal, Spain and Sweden. Orla first checks that it is you. If you have no passkey yet, you create one there (Face ID, Touch ID or your phone) or add an authenticator app. Then a window opens where you find your bank and sign in. Orla never sees your bank password.
- **Open an account in dollars or euros inside Orla:** US details (account and routing number), a European IBAN, or both, issued by Orla's account partner if it approves you. Money paid in arrives as USDC, a digital dollar, in a wallet you own, less the transfer and network fees. It depends on where you live or, for a company, where it is registered and who owns it. Right now it does not open for people living in the EU or the UK, or for addresses in New York, California or Connecticut. In the US you get dollars only. Some other countries are closed too: Orla tells you before any check starts.
- **Connect crypto:** exchanges (Binance, Bybit, OKX, Kraken, Coinbase, Hyperliquid) and crypto wallets, by their public address or by connecting your wallet app (WalletConnect).
- **Connect where you sell:** Stripe, Shopify, PayPal, Etsy, Gumroad, Lemon Squeezy, Bandcamp, YouTube, the App Store, Google Play and AdMob.
- **Connect the rest of your work:** HubSpot, QuickBooks or Xero for a company, Gmail, and Telegram or Slack to ask Orla from there.
- **Something else?** Tell Claude which service you need, and after your yes it sends the request to Orla's team. If you or a developer can write a script, "Any other system" in Connections gives a key for sending transactions in by API.

Which of these you see depends on the kind of space and the country. Ask Claude "What can I connect to Orla?" for your own list.

### What you also get in Orla itself

**For your own money**

- Budgets, subscriptions and net worth across banks, exchanges and wallets.
- A payment link for a set amount, when a friend owes you or you did a small job.
- A permanent payment page of your own, orla.finance/@name, where anyone can enter an amount and pay you.
- A savings goal others can chip in to, and a family space with shared costs.

**For a company**

- Payment links, and a payment page under your company's name for your site, emails and profiles.
- Quotes your client accepts online, contracts that show what is not billed yet, and card payments on invoices once you connect Stripe.
- Payout batches: one list of up to 200 payouts, typed in, imported from a CSV or built from supplier bills, and approved as a whole in Orla. If you pay from a bank account, Orla records the batch and you make the transfers in your bank.
- Your team, each person with their own role, and your bookkeeper in the same books.
- Stripe and Shopify for your sales and fees, and HubSpot, QuickBooks and Xero connected alongside your Orla books.

Freelancing? Payment links, quotes, contracts and payout batches work in a personal space too. Contracts and card payments are not on every Orla account. What you see depends on the kind of space, your role in it and your country.

## Try asking

Nothing in Orla yet:

- "What can Orla do for me?"
- "Here is my bank statement. Show me the rows before you book them, then tell me where the money went." (attach the file)
- "I have no statement at hand. Help me add one account and record the last thing I paid for."

Once your data is in Orla:

- "What is missing this month: payments with no receipt, bills still waiting? Is it ready to close?"
- "Sort my uncategorized transactions, and show me each batch before saving."
- "Give me this month's overview: spending, expenses against budget, bills due and anything unsorted."
- "Show my accounts receivable: which invoices are overdue, and what does cash flow look like?"
- "What is in accounts payable, and which bills are due this week?"
- "Do a bank reconciliation before month-end close."
- "Who owes whom for the shared expenses from our trip?"

Five skills come with the plugin: getting started (`orla-start`), sorting transactions, a read-only month overview, statement import and shared expenses.

## What Claude can read

- **Your books:** accounts and last sync, transactions, categories, budgets, goals, net worth, contacts, and expenses with no receipt.
- **Money owed:** invoices and supplier bills by age, who is late and who to remind, income by client and how fast each one pays. Supplier bills are flagged on new bank details or a likely duplicate.
- **Contracts:** terms, the next invoice, and what a contract has not billed yet.
- **Financial reports:** spending, cash flow and cash forecast, VAT and tax readiness, loans, trial balance, and won HubSpot deals beside your invoices if you connected HubSpot.
- **For your accountant:** links to the period's transactions, the journal for Xero or QuickBooks and the month's archive.

## What Claude can record

- **Setup:** an account you keep by hand and your first bank statement, right in the chat.
- **Day to day, as an expense tracker:** a transaction and fixes to its category, payee, note or tags; many rows sorted at once after a preview; a split; a category rule; receipts and files on a transaction.
- **Budgeting and plans:** a change to a budget's limit, a savings goal, a recurring payment on your calendar as a plan.
- **Bills:** a supplier bill from a file, waiting for you to accept it; a bill you already paid from your bank, tied to its bank row.
- **Invoices:** drafts, recurring invoices and payment reminders. Claude emails a client only what you previewed or a schedule you approved, and only if you ticked that on the consent screen.
- **Routines:** a question Orla answers on a schedule, by email or Telegram.
- **Month close:** reconciliation, and a request to close a ready month that you confirm in Orla.

An imported statement can be taken back out within 7 days, except rows you have changed or linked since, or closed with the month. Claude can also delete transactions it recorded itself, after showing you the list.

## Recipes: ready prompts and skills

Not sure what to ask? [Orla's recipes](https://orla.finance/en/recipes) are ready prompts and skills, one job each. They read what you attach (an export, a statement, a contract, a bank's letter) and give you a list, a table or a draft to check. With Orla connected, most of them can read your books instead. Copy a prompt, or install them all as the separate **Orla Finance Recipes** plugin.

- **Bills, contracts and clients:** which bills are due this week and what can wait, a supplier's bill against the contract, a contract's renewal and last day to cancel, who owes you and who to remind.
- **Your bank:** documents for a new business account, a draft reply to a bank's request for information, the first day after your account is frozen.
- **The week and the month:** a Monday check, how long the cash lasts, what is still open before you close the month, a monthly investor update.
- **Company rules:** who can start, approve and send payments, and a spending policy with limits by role.
- **For accountants and bookkeepers:** a client's bank statement reconciled to their books, one letter asking for every missing document, a client's month you take over.

Recipes give no legal, tax or investment advice.

## Good to know

Card numbers, IBANs and wallet addresses are masked by default. You can show them in full only in spaces you own.

The amount, date and account of a transaction cannot be edited. Claude records up to 200 entries per space in any 24 hours, so a long statement may take more than one day, and statement files over 1 MB are imported in Orla itself. Month close, reconciliation, the cash forecast, routines and some reports are not on every Orla account.

[How it works](https://orla.finance/en/mcp) · [Privacy](https://orla.finance/en/privacy) · support@orla.finance
