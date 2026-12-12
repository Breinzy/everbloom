"""Everyone in Bramblebrook, in the order the game lists them."""
from people import bram, felix, june, marin, rosie, theo

CAST = [rosie.FOLK, bram.FOLK, june.FOLK, theo.FOLK, marin.FOLK, felix.FOLK]
BY_KEY = {f.key: f for f in CAST}
