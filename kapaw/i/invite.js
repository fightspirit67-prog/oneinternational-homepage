// 친구 초대 링크 /kapaw/i/?c=열쇠 (한국어)·/kapaw/ja/i/?c=열쇠 (일본어) — 게임 [초대 링크 보내기]가 보낸 주소 (게임 쪽 UI/InviteLink.cs).
//   [게임 받기]  안드로이드: Play 스토어 주소에 열쇠를 실어 보냄 → 설치 뒤 게임이 읽음
//                아이폰: 스토어가 값을 못 넘기므로 이 링크를 복사해 두고 App Store로 → 게임의 [초대 받기]가 붙임
//   [이미 게임이 있어요]  kapaw://i/열쇠로 게임을 바로 엶
//   방문 기록·분석 도구 없음. 보상 이야기도 넣지 않음 (게임 안에서만 안내)
(function () {
    var key = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
    if (!/^[A-Z2-9]{10}$/.test(key)) key = '';
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);   // 아이패드는 PC처럼 보일 때가 있음
    var android = /Android/.test(ua);
    var play = 'https://play.google.com/store/apps/details?id=com.one.kapaw&referrer='
        + encodeURIComponent('utm_source=invite&utm_medium=friend' + (key ? '&c=' + key : ''));
    var appStore = 'https://apps.apple.com/app/id6821535063?ct=invite';
    document.body.className = ios ? 'ios' : android ? 'android' : 'pc';

    function copyLink() {
        var link = location.origin + location.pathname + '?c=' + key;
        var box = document.createElement('textarea');
        box.value = link; box.setAttribute('readonly', '');
        box.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(box);
        box.select(); box.setSelectionRange(0, link.length);
        var ok = document.execCommand('copy');
        box.remove();
        if (!ok && navigator.clipboard) navigator.clipboard.writeText(link).catch(function () { });
    }

    var get = document.getElementById('get'), open = document.getElementById('open');
    get.href = ios ? appStore : play;
    if (ios && key) get.addEventListener('click', copyLink);
    if (!key) open.remove();
    else open.href = ios ? 'kapaw://i/' + key
        : 'intent://i/' + key + '#Intent;scheme=kapaw;package=com.one.kapaw;S.browser_fallback_url=' + encodeURIComponent(play) + ';end';
    document.getElementById('play').href = play;
    document.getElementById('apple').href = appStore;
})();
