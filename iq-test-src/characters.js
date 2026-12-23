/* IQ 구간별 동물 캐릭터 (직접 그린 오리지널) */
(function (root) {
  'use strict';
  const TIERS = [
    { k: 'owl', min: 130, name: '천재 부엉이', range: '130 이상', line: '남들 잘 때 우주를 계산하는 타입', bg: '#E9E3FF', ink: '#35297A' },
    { k: 'dolphin', min: 120, name: '영리한 돌고래', range: '120–129', line: '머리 회전이 파도보다 빠른 타입', bg: '#DDEBFF', ink: '#173F86' },
    { k: 'fox', min: 110, name: '눈치 빠른 여우', range: '110–119', line: '문제 보자마자 답 냄새부터 맡는 타입', bg: '#FFE6D3', ink: '#8C3510' },
    { k: 'cat', min: 90, name: '마음먹으면 하는 고양이', range: '90–109', line: '할 수 있는데 굳이 안 하는 타입', bg: '#FFF0C2', ink: '#6B4E00' },
    { k: 'panda', min: 80, name: '배부른 판다', range: '80–89', line: '생각보다 간식이 먼저인 타입', bg: '#E2F2D9', ink: '#2A561E' },
    { k: 'sloth', min: 70, name: '느긋한 나무늘보', range: '70–79', line: '정답까지 아주 천천히 가는 타입', bg: '#DCF0E8', ink: '#1F5240' },
    { k: 'fish', min: -1e9, name: '3초 금붕어', range: '69 이하', line: '방금 푼 문제도 까먹는 타입', bg: '#DDF5F2', ink: '#0C5A55' }
  ];
  const tierOf = iq => TIERS.find(t => iq >= t.min);

  // 공통 도구: 그라데이션(그림마다 고유 id), 그림자, 반짝이는 눈
  let CID = 0;
  const RG = (id, st, cx = '38%', cy = '30%', r = '78%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  const LG = (id, st, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const SH = '<ellipse cx="120" cy="217" rx="66" ry="8" fill="#000" opacity=".13"/>';
  // 반짝이는 눈: 홍채 색, 동공, 큰 빛·작은 빛
  const gEye = (x, y, r, iris, u, n) => `<defs>${RG(`ei${n}${u}`, [[0, '#fff8'], [.35, iris], [1, '#0008']], '40%', '35%', '70%')}</defs><circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ei${n}${u})"/><circle cx="${x + r * .05}" cy="${y + r * .06}" r="${r * .56}" fill="#14111A"/><circle cx="${x + r * .32}" cy="${y - r * .34}" r="${r * .26}" fill="#fff"/><circle cx="${x - r * .3}" cy="${y + r * .32}" r="${r * .11}" fill="#fff" opacity=".85"/>`;
  const dotEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17141C"/><circle cx="${x + r * .38}" cy="${y - r * .38}" r="${r * .36}" fill="#fff"/><circle cx="${x - r * .32}" cy="${y + r * .34}" r="${r * .14}" fill="#fff" opacity=".8"/>`;

  const ART = {
    owl: u => `<defs>
        ${RG('ob' + u, [[0, '#C49A70'], [.55, '#8E6646'], [1, '#5C3F2B']])}
        ${RG('obl' + u, [[0, '#FBF0DC'], [1, '#D9BC92']], '45%', '25%', '80%')}
        ${RG('ofd' + u, [[0, '#FFF8EA'], [1, '#E7D1AE']], '50%', '40%', '70%')}
        ${LG('ow' + u, [[0, '#7A563B'], [1, '#4E3524']])}
        ${LG('obk' + u, [[0, '#FFC15A'], [1, '#E8892A']])}
        ${LG('ocap' + u, [[0, '#3C3752'], [1, '#1E1B2B']])}
        ${LG('obook' + u, [[0, '#4C6FC9'], [1, '#2D4A9A']])}
      </defs>${SH}
      <path d="M68 82 C56 70 52 50 58 34 C70 46 84 58 96 66 Z M172 82 C184 70 188 50 182 34 C170 46 156 58 144 66 Z" fill="#5A3E2B" stroke="#3B281C" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M120 50 C172 50 194 96 191 142 C188 190 160 214 120 214 C80 214 52 190 49 142 C46 96 68 50 120 50 Z" fill="url(#ob${u})" stroke="#3B281C" stroke-width="3"/>
      <path d="M52 124 C36 146 38 186 66 206 C76 186 78 150 70 120 Z M188 124 C204 146 202 186 174 206 C164 186 162 150 170 120 Z" fill="url(#ow${u})" stroke="#3B281C" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M58 146 C62 160 64 174 66 188 M64 138 C68 154 70 170 70 186 M182 146 C178 160 176 174 174 188 M176 138 C172 154 170 170 170 186" stroke="#3B281C" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>
      <path d="M120 112 C152 112 170 136 168 166 C166 196 146 210 120 210 C94 210 74 196 72 166 C70 136 88 112 120 112 Z" fill="url(#obl${u})"/>
      <g fill="none" stroke="#B8925F" stroke-width="2.2" stroke-linecap="round" opacity=".75">
        <path d="M92 146 q5 6 10 0 M110 146 q5 6 10 0 M128 146 q5 6 10 0 M146 146 q-5 6 -10 0"/>
        <path d="M84 162 q5 6 10 0 M101 162 q5 6 10 0 M118 162 q5 6 10 0 M135 162 q5 6 10 0 M152 162 q5 6 10 0"/>
        <path d="M92 178 q5 6 10 0 M110 178 q5 6 10 0 M128 178 q5 6 10 0 M146 178 q-5 6 -10 0"/>
      </g>
      <path d="M120 78 C104 64 66 66 62 100 C60 124 86 138 120 130 C154 138 180 124 178 100 C174 66 136 64 120 78 Z" fill="url(#ofd${u})" stroke="#C9A97C" stroke-width="1.5"/>
      ${gEye(94, 102, 15.5, '#F2A91E', u, 1)}${gEye(146, 102, 15.5, '#F2A91E', u, 2)}
      <path d="M78 96 Q94 86 110 96" stroke="#7A5638" stroke-width="2" fill="none" opacity=".5"/><path d="M130 96 Q146 86 162 96" stroke="#7A5638" stroke-width="2" fill="none" opacity=".5"/>
      <circle cx="94" cy="102" r="23" fill="none" stroke="#25222F" stroke-width="4.5"/><circle cx="146" cy="102" r="23" fill="none" stroke="#25222F" stroke-width="4.5"/>
      <path d="M117 99 Q120 94 123 99" stroke="#25222F" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M78 92 A18 18 0 0 1 90 82" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/><path d="M130 92 A18 18 0 0 1 142 82" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
      <path d="M113 118 C113 112 127 112 127 118 C127 127 123 133 120 138 C117 133 113 127 113 118 Z" fill="url(#obk${u})" stroke="#9A5A18" stroke-width="1.6"/>
      <path d="M92 56 L92 66 Q120 78 148 66 L148 56 Z" fill="#1E1B2B"/>
      <path d="M120 26 L182 42 L120 58 L58 42 Z" fill="url(#ocap${u})" stroke="#15131F" stroke-width="2" stroke-linejoin="round"/>
      <path d="M120 30 L170 42 L120 34 Z" fill="#fff" opacity=".12"/>
      <path d="M120 42 C140 44 160 45 171 47 L171 74" stroke="#F4C44F" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M166 72 C166 70 176 70 176 72 L179 88 C179 90 163 90 163 88 Z" fill="#F4C44F" stroke="#C9971E" stroke-width="1.2"/><path d="M166 80 v7 M170 80 v8 M174 80 v7" stroke="#C9971E" stroke-width="1"/>
      <circle cx="120" cy="42" r="4.5" fill="#F4C44F" stroke="#C9971E" stroke-width="1"/>
      <path d="M64 176 C84 170 104 174 120 186 L120 212 C104 202 84 198 64 202 Z" fill="url(#obook${u})" stroke="#1E3270" stroke-width="2" stroke-linejoin="round"/>
      <path d="M176 176 C156 170 136 174 120 186 L120 212 C136 202 156 198 176 202 Z" fill="url(#obook${u})" stroke="#1E3270" stroke-width="2" stroke-linejoin="round"/>
      <path d="M68 172 C86 167 104 171 120 182 L120 206 C104 196 86 193 68 197 Z" fill="#FFFDF6"/><path d="M172 172 C154 167 136 171 120 182 L120 206 C136 196 154 193 172 197 Z" fill="#F1ECDF"/>
      <path d="M76 178 C88 175 100 177 112 183 M76 185 C88 182 100 184 112 190 M76 192 C86 189 96 191 106 195 M164 178 C152 175 140 177 128 183 M164 185 C152 182 140 184 128 190 M164 192 C154 189 144 191 134 195" stroke="#AEB8D2" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M60 170 C72 166 84 172 88 182 C78 188 64 184 60 170 Z M180 170 C168 166 156 172 152 182 C162 188 176 184 180 170 Z" fill="url(#ow${u})" stroke="#3B281C" stroke-width="2"/>`,

    dolphin: u => `<defs>
        ${LG('dw' + u, [[0, '#9CCBF7'], [1, '#4F8FDB']])}
        ${RG('db' + u, [[0, '#9AC7F7'], [.5, '#5E95DD'], [1, '#3463AE']], '35%', '25%', '85%')}
        ${LG('dbl' + u, [[0, '#F6FAFF'], [1, '#CFE2F8']], 0, 0, 1, 0)}
        ${LG('dt' + u, [[0, '#FFFFFF'], [1, '#E6E9F0']])}
      </defs>
      <path d="M0 190 C30 180 50 198 80 190 C110 182 130 198 160 190 C190 182 210 198 240 190 V240 H0 Z" fill="url(#dw${u})"/>
      <path d="M84 124 C70 122 58 126 50 134 C62 138 74 146 84 152 Z" fill="#3463AE" stroke="#1F3F78" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M98 208 C78 172 74 124 92 92 C104 70 126 58 148 62 C160 64 170 62 179 58 C188 54 194 60 188 67 C180 76 166 80 158 92 C146 116 150 170 140 208 Z" fill="url(#db${u})" stroke="#1F3F78" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M158 94 C148 122 152 170 142 208 L122 208 C130 172 132 126 141 100 C146 96 152 94 158 94 Z" fill="url(#dbl${u})"/>
      <path d="M150 134 C172 134 186 148 182 164 C168 162 154 154 146 142 Z" fill="#3A6CB8" stroke="#1F3F78" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M104 92 C110 80 122 72 136 70" stroke="#fff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>
      <path d="M126 70 Q130 66 134 70" stroke="#1F3F78" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      ${gEye(141, 84, 6.5, '#2A3B5E', u, 1)}
      <path d="M135 78 Q141 74 148 77" stroke="#1F3F78" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M157 82 Q168 85 178 78" stroke="#1F3F78" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="130" cy="94" rx="6.5" ry="3.6" fill="#F59BB0" opacity=".65"/>
      <g transform="rotate(10 184 36)">
        <path d="M184 14 L207 26 L184 38 L161 26 Z" fill="url(#dt${u})" stroke="#1D2433" stroke-width="2" stroke-linejoin="round"/>
        <path d="M161 26 L184 38 L184 62 L161 50 Z" fill="#E44B3F" stroke="#1D2433" stroke-width="2" stroke-linejoin="round"/>
        <path d="M207 26 L184 38 L184 62 L207 50 Z" fill="#2E74DA" stroke="#1D2433" stroke-width="2" stroke-linejoin="round"/>
        <path d="M168.7 30 L176.3 34 L176.3 42 L168.7 38 Z M168.7 46 L176.3 50 L176.3 58 L168.7 54 Z" fill="#F6C344"/>
        <path d="M191.7 42 L199.3 38 L199.3 46 L191.7 50 Z" fill="#4CB86A"/><path d="M191.7 34 L199.3 30 L199.3 38 L191.7 42 Z" fill="#F08A2E"/>
        <path d="M176.3 18 L199.3 30 M191.7 18 L168.7 30 M161 34 L184 46 M161 42 L184 54 M168.7 30 V54 M176.3 34 V58 M207 34 L184 46 M207 42 L184 54 M199.3 30 V54 M191.7 34 V58" stroke="#1D2433" stroke-width="1.5"/>
        <path d="M166 24 L184 15 L190 18" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>
      </g>
      <path d="M0 202 C30 194 50 210 80 202 C110 194 130 210 160 202 C190 194 210 210 240 202 V240 H0 Z" fill="#5B9BE3" opacity=".9"/>
      <path d="M86 204 C92 192 104 192 112 202 M130 204 C136 192 148 192 156 202" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <circle cx="72" cy="186" r="5.5" fill="#fff"/><circle cx="60" cy="174" r="3.2" fill="#fff"/><circle cx="168" cy="186" r="5" fill="#fff"/><circle cx="180" cy="174" r="2.8" fill="#fff"/><circle cx="86" cy="176" r="2.4" fill="#fff"/>
      <path d="M20 214 q14 -6 28 0 M184 222 q14 -6 28 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>`,

    fox: u => `<defs>
        ${RG('fb' + u, [[0, '#FFB46E'], [.55, '#EF7F33'], [1, '#C0561C']], '40%', '25%', '85%')}
        ${RG('fh' + u, [[0, '#FFB46E'], [.6, '#F08536'], [1, '#C95E20']], '45%', '30%', '80%')}
        ${LG('fl' + u, [[0, '#EAF6FF'], [1, '#B9DDF7']])}
        ${LG('fwd' + u, [[0, '#9A6236'], [1, '#5E3A1E']], 0, 0, 1, 1)}
      </defs>${SH}
      <path d="M148 208 C214 214 232 150 202 114 C190 100 172 108 178 126 C186 152 178 182 146 190 Z" fill="url(#fb${u})" stroke="#7A3510" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M202 114 C190 100 172 108 178 126 C182 138 185 148 185 156 C196 150 210 136 208 124 L203 122 L206 116 Z" fill="#FFF8EF" stroke="#7A3510" stroke-width="2" stroke-linejoin="round"/>
      <path d="M186 142 C194 150 196 166 190 180 M178 160 C184 170 182 184 172 192" stroke="#B4501A" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>
      <path d="M84 210 C76 174 84 144 104 128 L140 128 C160 144 168 174 160 210 Z" fill="url(#fb${u})" stroke="#7A3510" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M100 130 C104 150 108 166 112 172 L116 166 L120 176 L124 166 L128 172 C132 166 136 150 144 130 Z" fill="#FFF8EF"/>
      <path d="M90 210 C88 196 92 186 100 182 C108 186 112 196 112 210 Z M132 210 C132 196 136 186 144 182 C152 186 156 196 154 210 Z" fill="#4A2A1C"/>
      <path d="M78 76 L68 22 C86 30 104 44 116 58 Z M166 76 L176 22 C158 30 140 44 128 58 Z" fill="url(#fh${u})" stroke="#7A3510" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M82 66 L76 34 C88 42 98 50 104 58 Z M162 66 L168 34 C156 42 146 50 140 58 Z" fill="#4A2A1C"/>
      <path d="M86 58 L84 46 M92 60 L90 48 M158 58 L160 46 M152 60 L154 48" stroke="#FFF8EF" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <path d="M66 92 C64 68 92 54 122 54 C152 54 180 68 178 92 C176 104 170 110 172 116 C160 116 150 124 140 130 C132 134 126 138 122 140 C118 138 112 134 104 130 C94 124 84 116 72 116 C74 110 68 104 66 92 Z" fill="url(#fh${u})" stroke="#7A3510" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M72 116 C84 112 96 116 106 124 C112 128 118 134 122 140 C126 134 132 128 138 124 C148 116 160 112 172 116 C164 104 150 102 138 104 C130 106 126 104 122 102 C118 104 114 106 106 104 C94 102 80 104 72 116 Z" fill="#FFF8EF"/>
      <ellipse cx="122" cy="132" rx="7.5" ry="5.2" fill="#2B1A14"/><ellipse cx="119.5" cy="130" rx="2.4" ry="1.4" fill="#fff" opacity=".7"/>
      <path d="M88 90 C94 82 106 82 112 90 C106 94 94 94 88 90 Z" fill="#2B1A14"/><path d="M86 84 C94 78 106 78 114 84" stroke="#9E4518" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M112 120 Q122 127 134 118" stroke="#2B1A14" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="88" cy="104" rx="7" ry="4" fill="#F48A8A" opacity=".35"/>
      <path d="M160 108 L192 150" stroke="url(#fwd${u})" stroke-width="10" stroke-linecap="round"/>
      <circle cx="148" cy="90" r="25" fill="url(#fl${u})" opacity=".85"/>
      ${gEye(148, 92, 11, '#5A3214', u, 1)}
      <circle cx="148" cy="90" r="25" fill="none" stroke="#2F2B3A" stroke-width="5.5"/>
      <path d="M134 76 Q140 70 149 69" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".95"/>
      <path d="M178 140 C186 134 198 138 198 148 C198 156 188 160 180 156 C174 152 174 144 178 140 Z" fill="url(#fh${u})" stroke="#7A3510" stroke-width="2.2"/>`,

    cat: u => `<defs>
        ${RG('cb' + u, [[0, '#D3D9E4'], [.55, '#A6AFC0'], [1, '#7A8498']], '40%', '25%', '85%')}
        ${RG('ch' + u, [[0, '#D9DEE8'], [.6, '#AAB3C4'], [1, '#808AA0']], '45%', '30%', '80%')}
        ${RG('cy' + u, [[0, '#FF8FA3'], [.6, '#E8607A'], [1, '#B93A57']], '35%', '30%', '75%')}
        ${RG('ce' + u, [[0, '#E9FFB0'], [.6, '#A9D65A'], [1, '#6E9E2A']], '40%', '35%', '70%')}
      </defs>${SH}
      <path d="M160 202 C204 206 214 168 194 148 C186 140 176 148 182 158 C192 172 184 190 158 190 Z" fill="url(#cb${u})" stroke="#4C5466" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M190 156 l-8 6 M194 168 l-9 3 M190 182 l-9 -2" stroke="#6F788C" stroke-width="3" stroke-linecap="round"/>
      <path d="M74 210 C64 164 84 128 120 126 C156 128 176 164 166 210 Z" fill="url(#cb${u})" stroke="#4C5466" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M102 132 C106 156 112 170 120 178 C128 170 134 156 138 132 Z" fill="#F7F5F1"/>
      <path d="M84 158 q10 5 18 -1 M80 176 q10 5 18 -1 M156 158 q-10 5 -18 -1 M160 176 q-10 5 -18 -1" stroke="#6F788C" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M90 210 C88 198 94 192 104 192 C114 192 120 198 118 210 Z M122 210 C120 198 126 192 136 192 C146 192 152 198 150 210 Z" fill="#F7F5F1" stroke="#4C5466" stroke-width="2"/>
      <path d="M100 210 v-6 M108 210 v-6 M132 210 v-6 M140 210 v-6" stroke="#B9BDC7" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M70 84 L70 30 C84 36 100 48 112 60 Z M170 84 L170 30 C156 36 140 48 128 60 Z" fill="url(#ch${u})" stroke="#4C5466" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M78 72 L78 42 C88 48 96 54 102 60 Z M162 72 L162 42 C152 48 144 54 138 60 Z" fill="#F4AFBD"/>
      <path d="M62 100 C60 68 88 52 120 52 C152 52 180 68 178 100 C178 112 184 116 180 122 C172 134 150 142 120 142 C90 142 68 134 60 122 C56 116 62 112 62 100 Z" fill="url(#ch${u})" stroke="#4C5466" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M110 56 L115 76 L120 56 Z M124 56 L125 74 L131 58 Z M100 60 L109 75 L108 58 Z" fill="#6F788C"/>
      <path d="M62 98 l14 3 M62 110 l14 -2 M178 98 l-14 3 M178 110 l-14 -2" stroke="#6F788C" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="96" cy="99" rx="13" ry="11" fill="url(#ce${u})"/><ellipse cx="144" cy="99" rx="13" ry="11" fill="url(#ce${u})"/>
      <ellipse cx="97" cy="101" rx="3.8" ry="7.5" fill="#15121A"/><ellipse cx="145" cy="101" rx="3.8" ry="7.5" fill="#15121A"/>
      <circle cx="100" cy="102" r="2" fill="#fff"/><circle cx="148" cy="102" r="2" fill="#fff"/>
      <path d="M81 98 Q96 85 111 98 L111 88 Q96 78 81 88 Z M129 98 Q144 85 159 98 L159 88 Q144 78 129 88 Z" fill="url(#ch${u})"/>
      <path d="M82 98 Q96 90 110 98 M130 98 Q144 90 158 98" stroke="#3A3546" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M98 118 C98 110 110 108 120 112 C130 108 142 110 142 118 C142 126 132 130 120 128 C108 130 98 126 98 118 Z" fill="#F7F5F1"/>
      <path d="M114 111 C114 108 126 108 126 111 C126 114 122 117 120 118 C118 117 114 114 114 111 Z" fill="#E68A9C"/>
      <path d="M120 118 Q114 126 107 121 M120 118 Q126 126 133 121" stroke="#3A3546" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M100 118 L72 113 M100 122 L73 127 M140 118 L168 113 M140 122 L167 127" stroke="#5F6678" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="86" cy="117" rx="7" ry="4" fill="#F2A7B4" opacity=".55"/><ellipse cx="154" cy="117" rx="7" ry="4" fill="#F2A7B4" opacity=".55"/>
      <circle cx="58" cy="188" r="25" fill="url(#cy${u})" stroke="#9E2E48" stroke-width="2"/>
      <path d="M36 178 Q58 166 80 182 M35 192 Q56 180 82 196 M46 169 Q66 194 63 212 M66 166 Q50 190 55 212 M40 202 Q60 196 76 206" stroke="#B4324F" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M44 176 Q52 170 60 170" stroke="#fff" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>
      <path d="M82 196 C96 206 92 184 106 192 C114 197 102 210 118 206" stroke="#E8607A" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,

    panda: u => `<defs>
        ${RG('pw' + u, [[0, '#FFFFFF'], [.65, '#F3F3F6'], [1, '#D6D8DF']], '40%', '25%', '85%')}
        ${RG('pk' + u, [[0, '#4A4A56'], [1, '#1F1F26']], '35%', '25%', '85%')}
        ${LG('pbm' + u, [[0, '#8FD07A'], [1, '#4E9B40']], 0, 0, 1, 0)}
      </defs>${SH}
      <path d="M72 210 C60 164 80 124 120 122 C160 124 180 164 168 210 Z" fill="url(#pw${u})" stroke="#1E1E24" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="120" cy="178" rx="30" ry="24" fill="#fff" opacity=".7"/>
      <path d="M74 206 C70 188 84 180 98 186 C110 192 110 206 104 212 C94 216 78 214 74 206 Z M166 206 C170 188 156 180 142 186 C130 192 130 206 136 212 C146 216 162 214 166 206 Z" fill="url(#pk${u})" stroke="#1E1E24" stroke-width="2"/>
      <ellipse cx="90" cy="203" rx="8" ry="6" fill="#6B6B78"/><ellipse cx="150" cy="203" rx="8" ry="6" fill="#6B6B78"/>
      <circle cx="82" cy="196" r="2.6" fill="#6B6B78"/><circle cx="89" cy="193" r="2.6" fill="#6B6B78"/><circle cx="97" cy="195" r="2.6" fill="#6B6B78"/><circle cx="158" cy="196" r="2.6" fill="#6B6B78"/><circle cx="151" cy="193" r="2.6" fill="#6B6B78"/><circle cx="143" cy="195" r="2.6" fill="#6B6B78"/>
      <path d="M152 36 L178 214" stroke="url(#pbm${u})" stroke-width="12" stroke-linecap="round"/>
      <path d="M152 36 L178 214" stroke="#3E7E33" stroke-width="12" stroke-linecap="round" fill="none" opacity=".25" stroke-dasharray="0 0"/>
      <path d="M150 70 l14 -2 M155 110 l14 -2 M161 150 l14 -2 M166 188 l14 -2" stroke="#3E7E33" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M156 70 C176 52 198 54 210 64 C192 74 172 76 156 70 Z M160 110 C184 98 202 102 210 112 C192 120 174 118 160 110 Z M152 50 C140 34 142 20 150 14 C158 26 158 40 152 50 Z" fill="#7FC46A" stroke="#3E7E33" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M160 69 C176 62 192 62 204 64 M164 109 C180 104 194 106 204 111" stroke="#3E7E33" stroke-width="1.2" fill="none"/>
      <path d="M82 138 C66 150 66 178 88 184 C112 188 140 180 158 170 C168 164 166 150 156 150 C138 158 116 160 104 156 C98 148 98 140 96 132 Z" fill="url(#pk${u})" stroke="#1E1E24" stroke-width="2"/>
      <path d="M144 128 C160 126 172 136 170 150 C168 160 154 162 148 154 C142 146 140 138 144 128 Z" fill="url(#pk${u})" stroke="#1E1E24" stroke-width="2"/>
      <ellipse cx="160" cy="163" rx="12" ry="10.5" fill="url(#pk${u})" stroke="#1E1E24" stroke-width="2"/>
      <circle cx="74" cy="62" r="19" fill="url(#pk${u})" stroke="#1E1E24" stroke-width="2"/><circle cx="166" cy="62" r="19" fill="url(#pk${u})" stroke="#1E1E24" stroke-width="2"/>
      <circle cx="76" cy="64" r="9" fill="#5A5A66"/><circle cx="164" cy="64" r="9" fill="#5A5A66"/>
      <path d="M62 100 C62 66 90 52 120 52 C150 52 178 66 178 100 C178 130 152 144 120 144 C88 144 62 130 62 100 Z" fill="url(#pw${u})" stroke="#1E1E24" stroke-width="2.6"/>
      <path d="M84 84 C94 78 108 84 110 96 C112 110 102 118 92 116 C80 114 74 96 84 84 Z" fill="url(#pk${u})"/><path d="M156 84 C146 78 132 84 130 96 C128 110 138 118 148 116 C160 114 166 96 156 84 Z" fill="url(#pk${u})"/>
      ${dotEye(97, 98, 5)}${dotEye(143, 98, 5)}
      <path d="M90 93 Q97 89 104 93 M136 93 Q143 89 150 93" stroke="#1E1E24" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M113 116 C113 111 127 111 127 116 C127 121 122 124 120 124 C118 124 113 121 113 116 Z" fill="#26262C"/><ellipse cx="117.5" cy="114" rx="2.2" ry="1.2" fill="#fff" opacity=".6"/>
      <path d="M120 124 V129 M111 130 Q120 138 129 130" stroke="#26262C" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="84" cy="124" rx="9" ry="5" fill="#F4A3B5" opacity=".7"/><ellipse cx="156" cy="124" rx="9" ry="5" fill="#F4A3B5" opacity=".7"/>
      <path d="M128 132 C140 128 152 132 158 140 C148 144 136 142 128 132 Z" fill="#7FC46A" stroke="#3E7E33" stroke-width="1.4"/>
      <path d="M80 64 C90 56 104 54 112 56" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>`,

    sloth: u => `<defs>
        ${RG('sb' + u, [[0, '#CDAA84'], [.55, '#A98460'], [1, '#7A5A3E']], '40%', '25%', '85%')}
        ${RG('sf' + u, [[0, '#FFF7E9'], [1, '#E9D6B7']], '50%', '35%', '75%')}
        ${LG('sbr' + u, [[0, '#8E6A47'], [1, '#5E4229']])}
      </defs>
      <path d="M-4 54 C60 44 122 62 244 40 L244 56 C122 76 60 60 -4 70 Z" fill="url(#sbr${u})" stroke="#3F2B1A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M20 58 q10 -4 20 0 M120 64 q12 -4 24 -2 M190 50 q10 -4 20 -2" stroke="#3F2B1A" stroke-width="1.6" fill="none" opacity=".5" stroke-linecap="round"/>
      <path d="M40 54 C32 32 44 18 56 22 C60 38 52 50 40 54 Z M198 46 C206 24 224 22 230 32 C222 44 210 48 198 46 Z M150 60 C152 76 142 86 132 86 C130 72 138 62 150 60 Z" fill="#79BD70" stroke="#3E7A38" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M55 24 C50 36 46 46 40 54 M229 33 C216 39 208 43 198 46 M149 61 C144 70 138 78 132 85" stroke="#3E7A38" stroke-width="1.3" fill="none"/>
      <path d="M92 124 C78 102 76 78 84 58 L100 60 C96 80 100 100 110 116 Z M148 124 C162 102 164 78 156 58 L140 60 C144 80 140 100 130 116 Z" fill="url(#sb${u})" stroke="#4B3423" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M78 60 C80 50 86 46 92 50 M86 60 C88 50 94 46 100 50 M140 58 C142 48 148 44 154 48 M148 58 C150 48 156 44 162 48" stroke="#F1E2C4" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M86 84 l-6 -2 M90 98 l-6 -1 M154 84 l6 -2 M150 98 l6 -1" stroke="#7A5A3E" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="120" cy="158" rx="47" ry="57" fill="url(#sb${u})" stroke="#4B3423" stroke-width="2.6"/>
      <ellipse cx="120" cy="168" rx="28" ry="36" fill="#C9A884" opacity=".85"/>
      <path d="M100 150 q4 4 8 0 M114 162 q4 4 8 0 M128 150 q4 4 8 0 M106 178 q4 4 8 0 M124 182 q4 4 8 0" stroke="#8E6A47" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M90 198 C84 212 86 224 98 226 C104 216 104 206 102 198 Z M150 198 C156 212 154 224 142 226 C136 216 136 206 138 198 Z" fill="url(#sb${u})" stroke="#4B3423" stroke-width="2.2"/>
      <path d="M92 226 l-2 6 M98 226 l0 6 M142 226 l0 6 M148 226 l2 6" stroke="#F1E2C4" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="120" cy="112" r="39" fill="url(#sb${u})" stroke="#4B3423" stroke-width="2.6"/>
      <path d="M84 112 C84 88 104 80 120 84 C136 80 156 88 156 112 C156 134 140 146 120 146 C100 146 84 134 84 112 Z" fill="url(#sf${u})"/>
      <path d="M88 104 C94 94 110 96 113 110 C108 120 92 118 88 104 Z M152 104 C146 94 130 96 127 110 C132 120 148 118 152 104 Z" fill="#5A4130"/>
      <path d="M96 108 Q102 113 108 108 M132 108 Q138 113 144 108" stroke="#FBF3E6" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M112 120 C112 114 128 114 128 120 C128 126 122 128 120 128 C118 128 112 126 112 120 Z" fill="#3C2A20"/><ellipse cx="117" cy="118" rx="2.4" ry="1.3" fill="#fff" opacity=".55"/>
      <path d="M106 132 Q120 143 134 132" stroke="#3C2A20" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="96" cy="128" rx="7" ry="4" fill="#E9A0A0" opacity=".55"/><ellipse cx="144" cy="128" rx="7" ry="4" fill="#E9A0A0" opacity=".55"/>
      <path d="M96 82 C104 76 114 74 124 76" stroke="#E7C9A0" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
      <path d="M170 84 h52 a10 10 0 0 1 10 10 v18 a10 10 0 0 1 -10 10 h-40 l-11 9 v-9 h-1 a10 10 0 0 1 -10 -10 v-18 a10 10 0 0 1 10 -10 Z" fill="#fff" stroke="#3F5A4D" stroke-width="2"/>
      <circle cx="184" cy="103" r="4.2" fill="#1F5240"/><circle cx="198" cy="103" r="4.2" fill="#1F5240" opacity=".55"/><circle cx="212" cy="103" r="4.2" fill="#1F5240" opacity=".25"/>`,

    fish: u => `<defs>
        ${RG('gb' + u, [[0, '#FFFFFF'], [.7, '#E6F7FA'], [1, '#BFE6EE']], '35%', '25%', '85%')}
        ${LG('gw' + u, [[0, '#B8E9F1'], [1, '#76C9D8']])}
        ${RG('gf' + u, [[0, '#FFC27D'], [.55, '#F5853A'], [1, '#D35A1B']], '35%', '30%', '80%')}
        ${LG('gfn' + u, [[0, '#FFD39E'], [1, '#F59A4E']], 0, 0, 1, 0)}
      </defs>${SH}
      <path d="M78 54 C78 47 83 45 90 45 H150 C157 45 162 47 162 54 C162 62 156 64 156 72 C196 92 208 140 188 176 C174 202 150 214 120 214 C90 214 66 202 52 176 C32 140 44 92 84 72 C84 64 78 62 78 54 Z" fill="url(#gb${u})" stroke="#7DBFCB" stroke-width="3"/>
      <path d="M48 116 C70 108 94 124 120 116 C146 108 170 124 194 114 C200 140 196 162 186 178 C172 202 150 212 120 212 C90 212 68 202 54 178 C44 162 40 140 48 116 Z" fill="url(#gw${u})"/>
      <path d="M48 116 C70 108 94 124 120 116 C146 108 170 124 194 114" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>
      <path d="M68 200 C82 188 98 192 106 200 C118 196 130 196 140 202 C150 192 164 190 174 198 C160 210 140 212 120 212 C100 212 82 208 68 200 Z" fill="#E7C891" stroke="#C3A267" stroke-width="1.4"/>
      <circle cx="94" cy="200" r="4.2" fill="#C9A66A"/><circle cx="148" cy="202" r="3.6" fill="#B89355"/><circle cx="122" cy="204" r="3" fill="#D6B67C"/>
      <path d="M74 198 C64 178 70 158 80 146 C84 164 80 182 84 198 Z M82 196 C92 174 102 168 110 166 C100 180 96 190 94 198 Z" fill="#5DBB7A" stroke="#3A8C55" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M148 154 C162 132 178 126 196 124 C190 140 188 154 194 172 C176 170 162 164 148 154 Z" fill="url(#gfn${u})" stroke="#C9601E" stroke-width="1.8" stroke-linejoin="round" opacity=".95"/>
      <path d="M156 152 L190 130 M158 156 L190 150 M156 160 L188 168" stroke="#E07A30" stroke-width="1.2" opacity=".7"/>
      <path d="M78 150 C78 128 100 116 124 120 C146 124 158 138 156 154 C154 172 134 184 112 182 C92 180 78 170 78 150 Z" fill="url(#gf${u})" stroke="#B9500F" stroke-width="2.2"/>
      <path d="M106 120 C112 104 126 102 136 110 C130 114 126 118 124 121 Z M104 180 C110 192 122 194 130 186 C122 184 116 182 110 180 Z" fill="url(#gfn${u})" stroke="#C9601E" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M118 140 q6 4 0 8 M128 136 q6 4 0 8 M128 152 q6 4 0 8 M138 146 q6 4 0 8 M118 158 q6 4 0 8" stroke="#D9651F" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M110 132 C114 144 114 160 108 172" stroke="#D9651F" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="96" cy="145" r="12" fill="#fff" stroke="#B9500F" stroke-width="1.4"/>${dotEye(95, 146, 6.5)}
      <ellipse cx="84" cy="163" rx="4.5" ry="4" fill="#B9440F"/><ellipse cx="84" cy="162" rx="2.2" ry="1.8" fill="#7A2A08"/>
      <path d="M96 128 C104 124 116 122 128 126" stroke="#fff" stroke-width="2.6" fill="none" opacity=".55" stroke-linecap="round"/>
      <circle cx="76" cy="126" r="4.2" fill="#fff" opacity=".9" stroke="#9AD3DD"/><circle cx="68" cy="110" r="5.8" fill="#fff" opacity=".9" stroke="#9AD3DD"/><circle cx="74" cy="122" r="1.2" fill="#fff"/>
      <circle cx="44" cy="62" r="25" fill="#fff" stroke="#9AC8C2" stroke-width="2"/><circle cx="66" cy="94" r="7" fill="#fff" stroke="#9AC8C2" stroke-width="2"/><circle cx="74" cy="108" r="4" fill="#fff" stroke="#9AC8C2" stroke-width="1.6"/>
      <path d="M36 55 C36 45 52 45 52 55 C52 62 44 63 44 70 M44 77 v.5" stroke="#0C5A55" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M92 62 C100 58 116 56 126 58" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M180 100 C186 112 188 124 186 136" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>`
  };

  function charSVG(k, cls) {
    const u = 'c' + (++CID).toString(36);
    return `<svg class="${cls || 'char'}" viewBox="0 0 240 240" role="img" aria-label="${TIERS.find(t => t.k === k).name}">${ART[k](u)}</svg>`;
  }
  root.IQC = { TIERS, tierOf, charSVG };
})(typeof window !== 'undefined' ? window : globalThis);
