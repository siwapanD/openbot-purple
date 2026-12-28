### Added

- The All reset cards page recommends which card to use first, filters cards by provider, and can be
  pinned to the sidebar.
- On this computer, you can use a Claude or ChatGPT reset card from the page, or schedule it: when the
  quota is exhausted, 1 hour before the card expires, or at a set time. Maverick must be open. These
  actions are not available for a joined server.
- The Usage page shows each 9Router model of an OpenCode agent, such as `ai/cc/claude-sonnet-5-5`,
  as its own row in the summary, and opens the breakdown by model.

### Fixed

- The Usage page shows an estimated cost for OpenCode agents that use 9Router models, such as
  `ai/cc/claude-sonnet-5-5`. Before, these agents showed $0.00 because OpenCode reported no cost
  for them. The estimate uses the API rates of the model, not subscription charges. It also applies
  to the usage that Maverick recorded before.
- The Usage page counts the 9Router usage of OpenCode agents like the usage of other models. "Savings
  with your plans" counts a 9Router Claude model under the Claude plan and a 9Router GPT model under
  the ChatGPT plan, and the chart shows this usage as Claude and Codex. 9Router GPT turns that read
  more than 272K input tokens in total also get an estimated cost now. Before, they had no cost.
- The two usage rings of a provider in the rail have contrasting colors: the 5-hour ring is green and the
  weekly ring is blue, the same colors as the bars in its usage card. Before, Claude and Codex used one
  brand color for both rings.
