# 겉모습 방향: 게임마다 하나씩 쓴다

고르는 메뉴는 없다. 사람의 말과 그림, 그 장르의 요즘 잘된 게임들이 어떻게 생겼는지에서 이 게임만의 짧은 방향을 쓴다.

## 규칙

- **사람의 말과 그림이 이긴다.** 이름 댄 겉모습은 그 말 그대로 만든다. "2.5D"는 고정 기울기 카메라 아래 3D, 또는 깊이·시차 있는 2D 층이다(평평한 탑다운도, 자유 3D 카메라도 아님). "플랫 벡터"는 플랫 벡터. "매너 로드 같은"은 그 게임의 카메라·비례·팔레트 분위기·빛(흙빛, 부드러운 낮빛, 큰 세상 속 작은 인물)을 가져오되 그림 자체는 가져오지 않는다. 코드로 그리기 어려운 겉모습(페인팅, 손그림, 실사, 하이비트 픽셀)이어도 다른 겉모습으로 바꾸지 말고 그쪽으로 최대한 만든다.
- **기본 겉모습은 없다.** 크림색 바탕에 맨 도형은 아무도 원하지 않는다. 겉모습에 대한 말이 없다고 가장 밋밋한 걸 해도 된다는 뜻이 아니다: 아래 표에서 훅과 사람의 말에 가까운 방향을 골라 *(추측)*. 두 게임에 습관처럼 같은 방향을 주지 않는다.
- **이모지·글꼴 기호를 그림으로 쓰지 않는다.** 인물·타일·아이콘·HUD 모두. 사람이 이모지를 이름으로 요청할 때만 예외.
- **적·유닛 종류마다 자기 실루엣.** 플레이 크기에서 읽히는 다른 외곽선. 같은 모양을 색·크기만 바꾸지 않는다.
- **베끼지 않는다.** 이름 댄 게임은 방향만 이끈다. 캐릭터·로고·정확한 그림은 주인 것(브리프 Avoid 줄).

## 쓰는 형식 (브리프의 "겉모습" 칸, 한 줄씩)

- **분위기:** 몇 단어의 피치, 화면이 주는 기분
- **카메라와 배율:** 시점, 기본 해상도와 배율 규칙(픽셀은 정수 배율)
- **모양:** 플레이어·위험·세상의 모양 언어(둥글고 부드럽게, 날카롭고 각지게, 블록)
- **명암:** 플레이어와 위험이 가장 밝거나 가장 어둡고, 배경은 좁은 범위
- **팔레트:** 역할 있는 색 몇 개(플레이어, 위협, 바닥, 강조)와 분위기, 빛과 그림자 색 이동(그림자는 차갑게, 빛은 따뜻하게, 또는 사람이 원하는 대로)
- **디테일:** 디테일이 갈 곳(얼굴, 가장자리, 훅)과 뺄 곳(플레이 뒤)
- **규칙:** 픽셀 밀도 하나, 외곽선 규칙 하나, 음영 모델 하나
- **시그니처:** 이 게임에만 있는 디테일 하나(등불 번짐, 종이 가장자리, 붓 질감)

## 피할 실패

픽셀아트에 스무딩 켜 둠 · 서브픽셀로 움직이는 카메라 · 한 화면에 픽셀 크기 둘 · 지저분한 메시에 외곽선 · 역할 없이 그대로 쓴 프리셋 팔레트 · 이모지 대역이 그대로 남은 HUD

## 장르별 잘된 게임에서 반복되는 방향

모델이 장르마다 2022~2026년 게임 여섯 개쯤을 읽은 것으로, 게임마다 확인한 표가 아니다. 섞어 쓰는 선택지이고 사람에게 메뉴로 보여 주지 않는다. 출처: Claude Code Game Studios `genres/art-direction.md` (MIT, `genres/LICENSE-claude-code-game-studios`).

| Genre | Directions that recur, with an example |
|---|---|
| Platformer | lit hi-bit pixel (*Animal Well*); rubber-hose cartoon (*Pizza Tower*); clean-line low poly (*Neon White*); authentic NES retro (*Shovel Knight*) |
| Action roguelite | heavy-ink mythic painterly (*Hades II*); comic vector 2.5D (*Rogue Legacy 2*); modern 16-bit pixel (*Dead Cells*); chiaroscuro (*Warm Snow*) |
| Survivors-like | gothic pixel (*Vampire Survivors*); high-legibility vector (*Brotato*); 2-bit monochrome chiaroscuro (*20 Minutes Till Dawn*) |
| Roguelike deckbuilder | tactile CRT dither (*Balatro*); creepy tabletop (*Inscryption*); picture-book papercraft (*Wildfrost*); dense GBA pixel (*Cobalt Core*) |
| Farming and cozy | 90s anime pixel (*Fields of Mistria*); vibrant tropical low poly (*Coral Island*); soft pastel gouache 3D (*Slime Rancher 2*) |
| Fishing | gothic low-poly fog (*DREDGE*); pixel sprites in a 3D sea (*Dave the Diver*); lo-fi PS1 (*WEBFISHING*) |
| Horror | PS1 dithered software rendering (*Signalis*, *Crow Country*); grimy lo-fi VHS (*Lethal Company*, *Buckshot Roulette*); claustrophobic minimal (*Iron Lung*) |
| Puzzle | orthographic minimal (*Patrick's Parabox*); ligne claire comic (*Chants of Sennaar*); hand-drawn wobbly grid (*Baba Is You*) |
| Metroidvania | hand-drawn graphic novel (*Nine Sols*); baroque pixel (*Blasphemous 2*); luminous hand-painted 2D (*Hollow Knight*) |
| Tower defence | clean low-poly diorama (*Thronefall*); saturated 2.5D cartoon (*Kingdom Rush*, *Bloons TD 6*); tactile isometric board (*Isle of Arrows*) |
| City builder | grounded historical realism (*Manor Lords*); dieselpunk woodcraft (*Timberborn*, *Frostpunk*); painterly micro-dioramas (*Tiny Glade*) |
| Colony sim | clean minimal pawns (*RimWorld*); hand-drawn cutaway (*Oxygen Not Included*); low-poly medieval timber (*Going Medieval*) |
| Shooter | high-contrast PS1 or Quake (*ULTRAKILL*, *Dusk*); chunky 2.5D sprites (*Boltgun*); volumetric kinetic (*Helldivers 2*) |
| Racing | isometric stylised low poly (*art of rally*); saturated 90s arcade (*Horizon Chase 2*); cockpit realism (*Pacific Drive*) |
| Party and social | physics ragdoll cute (*Party Animals*); flat vector caricature (*Among Us*); chaotic kitchen papercraft (*Overcooked! 2*) |
| Narrative | graphite and woodcut (*Slay the Princess*, *Pentiment*); manga over 3D dioramas (*Citizen Sleeper*); 2.5D volumetric pixel (*Until Then*) |
| Idle | desktop companion (*Rusty's Retirement*); high-contrast vector stage (*The Gnorp Apologue*); escalating collage (*Cookie Clicker*) |
| Auto-battler | tactile inventory grid (*Backpack Battles*); clean vector animals (*Super Auto Pets*); industrial mech diorama (*Mechabellum*) |
| Tactics | illuminated HD-2D (*Triangle Strategy*, *Songs of Conquest*); cel-shaded comic (*Tactical Breach Wizards*); grid pixel minimal (*Into the Breach*) |
| Soulslike | monumental dark fantasy (*Elden Ring*); belle-époque gothic (*Lies of P*); saturated cartoon (*Another Crab's Treasure*) |
| Factory | pristine geometric void (*Shapez 2*); grimy 2D dieselpunk (*Factorio*); first-person industrial (*Satisfactory*) |
| Survival craft | low-poly meshes with volumetric light (*Valheim*); voxel masonry (*Enshrouded*) |
| Action RPG | living oil painting (*No Rest for the Wicked*); gothic chiaroscuro (*Diablo IV*); anime watercolour cel (*Granblue Fantasy: Relink*) |
| Dungeon crawler | torch-lit masonry (*Dark and Darker*); 90s low poly (*Lunacid*); monochrome woodcut (*Cryptmaster*) |
| Hidden object and adventure | pen-and-ink doodle canvas (*Hidden Folks*); satirical caricature (*The Case of the Golden Idol*); cozy pastel flat-lay (*A Little to the Left*) |
| Monster taming | high-detail 2.5D sprites on 3D fields (*Pokémon Black and White 2*); the person's named game first |

표에 없는 장르: 가장 가까운 줄과 사람의 말.
