# IPv4 Subnet Planner

AI-assisted, offline HTML/JavaScript learning project for IT support and networking fundamentals. Open `index.html` locally in a browser; no package installation, login, network probing, or external services needed. Use fictional addresses for practice.

Enter an IPv4 address with CIDR prefix (e.g. `192.168.10.34/27`) to calculate the network, mask, directed broadcast, first/last usable addresses, total addresses and conventional usable host count. Prefixes /31 (point-to-point links) and /32 (host route) are handled explicitly. Invalid octets, prefixes, and ambiguous leading zeros are rejected.

Keyboard-accessible form, responsive layout, and visible validation feedback. The project calculates subnet arithmetic only; it does not verify network availability, IPv6, route policy, or operational suitability.

## Test

Requires Node.js, with no dependencies:
```sh
node test_subnet.js
```
The tests include edge prefixes, unsigned address ranges, invalid inputs, a matrix of all 33 prefixes, and simulated form events including recovery from invalid input. Browser rendering still needs checking on the target physical display.
