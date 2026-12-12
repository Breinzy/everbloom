"""Everyone in Bramblebrook, in the order the game lists them."""
from people import bram, felix, june, nora, rosie, theo

CAST = [rosie.FOLK, bram.FOLK, june.FOLK, theo.FOLK, nora.FOLK, felix.FOLK]
BY_KEY = {f.key: f for f in CAST}
