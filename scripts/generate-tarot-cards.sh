#!/bin/bash

# 赛博朋克塔罗牌批量生成脚本
# 需要安装 meoo-cli 并有足够的生成额度

# 大阿尔卡纳 (22张)
declare -a major_arcana=(
  "The Fool:愚者:futuristic jester with neon holographic mask"
  "The Magician:魔术师:android wizard with glowing cybernetic hands"
  "The High Priestess:女祭司:AI goddess with digital veil and binary code"
  "The Empress:皇后:cybernetic mother nature with neon flora"
  "The Emperor:皇帝:corporate overlord on digital throne"
  "The Hierophant:教皇:cyber priest with holographic scripture"
  "The Lovers:恋人:two androids with glowing heart connection"
  "The Chariot:战车:futuristic vehicle with neon trails"
  "Strength:力量:cybernetic lion tamer with energy whip"
  "The Hermit:隐者:lone hacker with glowing lantern"
  "Wheel of Fortune:命运之轮:holographic roulette of destiny"
  "Justice:正义:AI judge with balanced data scales"
  "The Hanged Man:倒吊人:suspended hacker in digital void"
  "Death:死神:grim reaper with neon scythe"
  "Temperance:节制:alchemical android mixing neon liquids"
  "The Devil:恶魔:digital demon with holographic chains"
  "The Tower:塔:collapsing skyscraper with electric explosion"
  "The Star:星星:cybernetic nymph under neon stars"
  "The Moon:月亮:holographic moon with digital wolves"
  "The Sun:太阳:artificial sun with radiating energy"
  "Judgement:审判:angelic AI with trumpet of awakening"
  "The World:世界:holographic globe with circuit patterns"
)

# 生成大阿尔卡纳
echo "Generating Major Arcana..."
for card in "${major_arcana[@]}"; do
  IFS=':' read -r name_cn name_en prompt <<< "$card"
  echo "Generating $name_cn ($name_en)..."

  meoo-cli image-generate \
    --prompt "Cyberpunk tarot card $name_en, $prompt, electric blue and magenta neon glow, dark futuristic city background, glitch art style, vertical tarot card format, chrome golden border with circuit patterns, mystical cyber aesthetic, high detail, cinematic lighting, 8k quality" \
    --ratio 2:3 \
    --quality high \
    --count 1 \
    --output "tarot-${name_en,,}.png"

  sleep 2
done

echo "Major Arcana generation complete!"

# 小阿尔卡纳 - 权杖 (14张)
suits_wands="Wands"
echo "Generating Wands suit..."
for i in {1..14}; do
  echo "Generating Wands $i..."
  meoo-cli image-generate \
    --prompt "Cyberpunk tarot card $i of Wands, glowing neon staff with electric energy, futuristic warrior, dark cyber city, vertical tarot format, chrome border with circuit patterns, magenta and cyan glow, high detail" \
    --ratio 2:3 \
    --quality high \
    --count 1
  sleep 2
done

# 小阿尔卡纳 - 圣杯 (14张)
echo "Generating Cups suit..."
for i in {1..14}; do
  echo "Generating Cups $i..."
  meoo-cli image-generate \
    --prompt "Cyberpunk tarot card $i of Cups, holographic chalice with liquid light, emotional android, neon reflections, vertical tarot format, chrome border, blue and purple glow, high detail" \
    --ratio 2:3 \
    --quality high \
    --count 1
  sleep 2
done

# 小阿尔卡纳 - 宝剑 (14张)
echo "Generating Swords suit..."
for i in {1..14}; do
  echo "Generating Swords $i..."
  meoo-cli image-generate \
    --prompt "Cyberpunk tarot card $i of Swords, laser blade sword with energy, cyber warrior, digital matrix background, vertical tarot format, chrome border, cyan and silver glow, high detail" \
    --ratio 2:3 \
    --quality high \
    --count 1
  sleep 2
done

# 小阿尔卡纳 - 星币 (14张)
echo "Generating Pentacles suit..."
for i in {1..14}; do
  echo "Generating Pentacles $i..."
  meoo-cli image-generate \
    --prompt "Cyberpunk tarot card $i of Pentacles, holographic coin with circuit patterns, digital wealth, golden neon glow, vertical tarot format, chrome border, yellow and orange glow, high detail" \
    --ratio 2:3 \
    --quality high \
    --count 1
  sleep 2
done

echo "All 78 tarot cards generated!"
