// Ce fichier servira plus tard pour les tests unitaires
// Pour l'instant c'est juste pour documenter les cas d'usage

/*
Exemples d'utilisation :

normalizeWord("École") → "ECOLE"
normalizeWord("Café") → "CAFE"
normalizeWord("À bientôt") → "ABIENTOT"

isWordValid("ÉCOLE") → true (si dans le dico)
isWordValid("ZZZZZZ") → false

isWordFormatValid("CHAT") → true
isWordFormatValid("CH@T") → false
isWordFormatValid("CHAT123") → false
isWordFormatValid("") → false

findLetterPositions("BANANE", "A") → [1, 3, 5]
findLetterPositions("BANANE", "N") → [2, 4]
findLetterPositions("BANANE", "Z") → []

isWordMatch("ÉCOLE", "ecole") → true
isWordMatch("ÉCOLE", "ECOLE") → true
isWordMatch("ÉCOLE", "MAISON") → false
*/