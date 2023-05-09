

# Obsidian Timeseries Diagram

This plugin is designed to create a timeseries diagram of weight data stored in a `weight.csv` file within an Obsidian vault. The plugin generates a chart using Chart.js and creates a markdown file named `Gewicht.md` in the root of the vault. The `Gewicht.md` file includes both the generated chart and a markdown version of the CSV table.

## Development
Run `docker-compose up` to get your code built as you change files.

## Installation

Specify the following variables in an .env file:
```bash
VAULT_PATH="/home/username/dev-vault"
PLUGIN_NAME="obsidian-timeseries"
```

Run `./updateObsidian.sh` to copy the relevant built files to your vault. Reload your vault via the
command pallet or restart Obsidian.