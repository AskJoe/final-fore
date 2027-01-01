// Use explicit event wording. A sports format, a sports talk show or a team name alone is insufficient.
export function isLiveEvent(program:string) {
  return !/\b(?:pre[ -]?game|post[ -]?game|recap|highlights|replay|talk show)\b/i.test(program) &&
    /\b(?:live (?:sports|games?|matches|match|playoffs|events?|football|baseball|basketball|hockey|soccer)|play[ -]by[ -]play|(?:rockies|mlb|nba|nfl|nhl|mls|baseball|football|basketball|soccer|hockey) (?:live )?games?|game broadcasts?)\b/i.test(program);
}
