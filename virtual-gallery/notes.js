// Room-specific reading notes, paired with the gallery's artist profiles.
const profiles={
 1:['금사홍','geum-sahong','금사홍은 야외에서 아이패드로 풍경을 스케치한 뒤, 밑칠하지 않은 천에 아크릴과 템페라로 옮긴다. 바다와 하늘이 한 빛깔로 이어지던 새벽의 기억이 그의 그림에 자주 등장하는 푸른색의 출발점이다.',
 'Geum Sahong sketches outdoors on an iPad, then paints in acrylic and tempera on untreated cloth. The blues that recur in his paintings grew out of a memory of daybreak by the sea, when water and sky seemed to share a single colour.'],
 3:['스티븐 존스','stephen-jones','호주 뉴사우스웨일스주 인버렐에서 활동하는 스티븐 존스는 초상화를 즐겨 그린다. 연필과 목탄으로 얼굴의 굴곡을 짚어 내고, 아크릴 물감으로 피부에 비치는 빛을 포착한다.',
 'Inverell artist Stephen Jones returns often to portraiture. In his drawings, pencil and charcoal trace the contours of a face. In his acrylic paintings, patches of colour catch the light falling across the skin.'],
 4:['민해정수','min-hea-jung-soo','홍익대학교에서 서양화를 공부한 민해정수는 희미해진 기억을 그림으로 되살린다. 멀리서 한 덩어리로 보이던 색 속에 새와 벌, 꽃잎과 나뭇잎을 세밀하게 그려 넣는다.',
 'Min Hea Jung Soo studied Western painting at Hongik University. She gives fading memories a visible form, painting birds, bees, petals and leaves in such fine detail that they merge into fields of colour at a distance.'],
 5:['조창환','cho-chang-hwan','추상화가 조창환은 호흡을 생명의 기운인 ‘기’와 연결한다. 〈숨〉 연작에서 그는 붓털 한 올로 어두운 색과 밝은 색을 번갈아 올린다. 열 겹 안팎의 물감이 쌓이는 동안 가느다란 선 사이로 밑색이 비친다.',
 'For abstract painter Cho Chang-hwan, breathing is an expression of gi, the life force. In SOOM (Breath), he alternates dark and light colours with a brush made from a single hair. Even after some ten layers, earlier colours show through the fine lines.'],
 6:['데비 도이','debbie-doye','데비 도이는 호주 뉴사우스웨일스주 북부 고원 지대에서 작업하는 도자 조각가다. 흙을 손으로 빚은 자국을 표면에 남겨, 빛의 방향에 따라 작은 굴곡마다 다른 그림자가 드리우게 한다.',
 'Debbie Doye is a ceramic sculptor working in the Northern Tablelands of New South Wales. She leaves the marks of her hands in the clay. As the light shifts, each small ridge casts a different shadow.']
}
const notes=[
 null,
 [1,'금사홍은 호랑이의 표정을 색으로 그린다.','Geum Sahong gives each tiger a distinct expression through colour.','〈호작도〉의 호랑이 두 마리를 번갈아 보자. 눈가의 선과 줄무늬의 색이 달라질 때 어느 쪽이 더 장난스럽게 보이는가?','Look from one tiger to the next in Hojakdo. How do the lines around the eyes and the colour of the stripes make one face seem more playful?'],
 [1,'금사홍은 같은 연꽃을 두 번 다르게 그렸다.','Geum Sahong paints two variations on the lotus.','두 점의 〈연모도〉에서 분홍 꽃잎 사이로 드러난 초록을 따라가 보자. 꽃과 잎이 겹치는 자리가 달라지면 시선이 머무는 곳도 달라진다.','Follow the green between the pink petals in these two lotus paintings. Notice how a change in the overlap of leaves and flowers draws your eye to a different part of each work.'],
 [3,'스티븐 존스는 얼굴에 비친 빛으로 표정을 읽는다.','Stephen Jones studies expression through light on the face.','초상화에서 눈 아래의 그늘을 따라가 보자. 선이 또렷한 곳과 종이 위로 부드럽게 풀리는 곳에서 표정이 어떻게 달라 보이는가?','Follow the shadow beneath an eye in a drawn portrait. Where does the line soften into the paper, and what does that do to the sitter’s expression?'],
 [4,'민해정수는 흐릿한 기억을 꽃과 잎으로 그린다.','Min Hea Jung Soo paints fading memories in flowers and leaves.','타원형 전시실 건너편에서 그림 한 점을 골라 천천히 다가가 보자. 하나의 색면에서 가장 먼저 모습을 드러내는 것은 무엇인가?','Choose a painting from across the Oval Room and walk towards it. Which detail is the first to emerge from the wash of colour?'],
 [5,'조창환은 한 올의 붓으로 호흡을 그린다.','Cho Chang-hwan paints breath with a single hair.','한 줄을 눈으로 따라가다가 몇 걸음 물러서 보자. 수많은 선이 하나의 색으로 모이는 거리를 찾아볼 수 있다.','Trace a single line with your eyes, then step back. At what distance do the many separate marks begin to read as one colour?'],
 [6,'데비 도이는 흙에 손의 흔적을 남긴다.','Debbie Doye lets the clay hold the marks of her hands.','말의 목에서 등으로 이어지는 선을 따라가 보자. 작품을 누르면 실제 사진이 열리고, 3D 모형을 돌리면 말들이 서로 겹치고 멀어지는 모습을 볼 수 있다.','Follow the line from a horse’s neck to its back. Select the sculpture to see the photograph, then turn the 3D model to watch the horses overlap and separate.'],
 [1,'금사홍의 푸른 산 위에 해와 달이 함께 떠 있다.','Sun and moon share the sky above Geum Sahong’s blue peaks.','〈일월오봉도〉 한가운데에서 양쪽으로 산등성이를 따라가 보자. 해와 달 아래로 비슷한 윤곽이 반복되지만, 봉우리마다 푸른 선의 간격이 조금씩 달라진다.','Start at the centre of Ilwolobongdo and follow the ridges outwards. Similar outlines recur beneath the sun and moon, but the spacing of the blue lines changes from peak to peak.']
]
function updateNote(n){
 const panel=$('note')
 panel.hidden=!notes[n]
 if(panel.hidden)return
 const [id,ko,en,lookKo,lookEn]=notes[n], [name,slug,bioKo,bioEn]=profiles[id]
 $('noteKo').textContent=ko
 $('noteEn').textContent=en
 $('profileRoom').textContent=names[n].split(' · ')[0]
 $('profileTitle').textContent=artists[id]
 $('profileName').textContent=name
 $('bioKo').textContent=bioKo+' '+lookKo
 $('bioEn').textContent=bioEn+' '+lookEn
 $('profileLink').href='https://www.artspacebyron.com.au/gallery/artists/'+slug+'/'
}
$('readNote').onclick=()=>{
 stopInput()
 $('profile').showModal()
 $('profile').scrollTop=0
}
$('foldNote').onclick=()=>{
 const folded=$('note').classList.toggle('folded')
 $('foldNote').textContent=folded?'+':'−'
 $('foldNote').setAttribute('aria-expanded',String(!folded))
}
