$(function () {

    // 공통 열기 / 닫기 / 바깥 클릭
    const icons = document.querySelectorAll(
        '.icon .information, .icon .introduce, .icon .banner, .icon .website, .icon .portfolio'
    );

    const windows = document.querySelectorAll(
        '#information, #introduce, #banner, #website, #portfolio'
    );

    icons.forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.stopPropagation();

            const targetId = icon.classList[0];
            const win = document.getElementById(targetId);
            if (!win) return;

            windows.forEach(w => {
                if (w !== win && w.style.display === 'block') {
                    closeWindow(w);
                }
            });

            win.style.display = 'block';

            if (win.id === 'information') {
                win.scrollTop = 0;
            }

            if (win.id === 'website') {
                resetWebsiteSlide();
            }

            if (win.id === 'portfolio') {
                sessionStorage.setItem('portfolioOpen', 'true');
            }
        });
    });

    windows.forEach(win => {
        const closeBtn = win.querySelector('.btn-close');
        if (!closeBtn) return;

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeWindow(win);
        });
    });

    document.addEventListener('click', (e) => {
        windows.forEach(win => {
            if (
                win.style.display === 'block' &&
                !win.contains(e.target) &&
                !e.target.closest('.wbs-gallery-viewer') &&
                !e.target.closest('.bnr-gallery-viewer') &&
                !e.target.closest('.itd-image-viewer')
            ) {
                closeWindow(win);
            }
        });
    });

    function closeWindow(win) {
        win.style.display = 'none';

        if (win.id === 'portfolio') {
            sessionStorage.removeItem('portfolioOpen');
        }
    }

    // 뒤로가기 했을 때 portfolio 창 다시 열기
    window.addEventListener('pageshow', () => {
        const portfolioWin = document.getElementById('portfolio');

        if (sessionStorage.getItem('portfolioOpen') === 'true' && portfolioWin) {
            portfolioWin.style.display = 'block';
        }
    });

    // portfolio 안 링크 눌렀을 때 상태 유지
    document.querySelectorAll('#portfolio a').forEach(link => {
        link.addEventListener('click', () => {
            sessionStorage.setItem('portfolioOpen', 'true');
        });
    });


    // Introduce
    $(document).on('click', '#introduce .chat .reply .img', function () {
        let bg = $(this).css('background-image');
        let url = bg.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');

        $('.itd-viewer-img').attr('src', url);
        $('.itd-image-viewer').addClass('active');
        $('body').css('overflow', 'hidden');
    });

    $(document).on('click', '.itd-viewer-close', function () {
        $('.itd-image-viewer').removeClass('active');
        $('body').css('overflow', 'auto');
    });

    $(document).on('click', '.itd-image-viewer', function (e) {
        if (
            !$(e.target).closest('.itd-viewer-img').length &&
            !$(e.target).closest('.itd-viewer-close').length
        ) {
            $('.itd-image-viewer').removeClass('active');
            $('body').css('overflow', 'auto');
        }
    });


    // Banner
    const $thumbs = $('#banner .img div');
    const bannerTotal = $thumbs.length;
    let bannerIndex = 0;

    function openBannerViewer(index) {
        bannerIndex = index;

        let bg = $thumbs.eq(index).css('background-image');
        let url = bg.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');

        $('.bnr-viewer-img').attr('src', url);
        $('.bnr-gallery-viewer').addClass('active');
        $('body').css('overflow', 'hidden');
    }

    function updateBannerImage() {
        let bg = $thumbs.eq(bannerIndex).css('background-image');
        let url = bg.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');
        $('.bnr-viewer-img').attr('src', url);
    }

    $(document).on('click', '#banner .img div', function () {
        openBannerViewer($(this).index());
    });

    $(document).on('click', '.bnr-viewer-next', function (e) {
        e.stopPropagation();
        bannerIndex = (bannerIndex + 1) % bannerTotal;
        updateBannerImage();
    });

    $(document).on('click', '.bnr-viewer-prev', function (e) {
        e.stopPropagation();
        bannerIndex = (bannerIndex - 1 + bannerTotal) % bannerTotal;
        updateBannerImage();
    });

    $(document).on('click', '.bnr-viewer-close', function () {
        $('.bnr-gallery-viewer').removeClass('active');
        $('body').css('overflow', 'auto');
    });

    $(document).on('click', '.bnr-gallery-viewer', function (e) {
        if (
            !$(e.target).closest('.bnr-viewer-img').length &&
            !$(e.target).closest('.bnr-viewer-prev').length &&
            !$(e.target).closest('.bnr-viewer-next').length &&
            !$(e.target).closest('.bnr-viewer-close').length
        ) {
            $('.bnr-gallery-viewer').removeClass('active');
            $('body').css('overflow', 'auto');
        }
    });


    // Website
    const $wrap = $('#website .rpy-wrap');
    const $items = $wrap.children();
    const total = $items.length;

    function getItemHeight() {
        return $('#website .reply-all').height();
    }

    $wrap.prepend($items.last().clone());
    $wrap.append($items.first().clone());

    let currentIndex = 1;

    function setSlidePosition() {
        const h = getItemHeight();
        $wrap.stop(true, true).css('margin-top', -(h * currentIndex));
    }

    setSlidePosition();

    function updateSlide() {
        const h = getItemHeight();

        $wrap.stop(true, true).animate({
            marginTop: -(h * currentIndex)
        }, 400, function () {
            if (currentIndex === total + 1) {
                currentIndex = 1;
                setSlidePosition();
            }

            if (currentIndex === 0) {
                currentIndex = total;
                setSlidePosition();
            }
        });
    }

    $(document).on('click', '#website .rpy-btn .down', function () {
        currentIndex++;
        updateSlide();
    });

    $(document).on('click', '#website .rpy-btn .up', function () {
        currentIndex--;
        updateSlide();
    });

    let wheelLock = false;

    $(document).on('wheel', '#website .reply-all', function (e) {
        if (wheelLock) return;

        wheelLock = true;

        if (e.originalEvent.deltaY > 0) {
            currentIndex++;
        } else {
            currentIndex--;
        }

        updateSlide();

        setTimeout(function () {
            wheelLock = false;
        }, 500);
    });

    function resetWebsiteSlide() {
        currentIndex = 1;
        setSlidePosition();
    }

    const $viewer = $('.wbs-gallery-viewer');
    const $viewerImg = $('.wbs-viewer-img');

    $(document).on('click', '#website .rpy-bg .img', function () {
        let bg = $(this).css('background-image');
        let url = bg.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');

        $viewer.addClass('active');
        $('body').css('overflow', 'hidden');

        $viewerImg.attr('src', url);
        $viewer.scrollTop(0);
    });

    $(document).on('click', '.wbs-viewer-close', function () {
        $viewer.removeClass('active');
        $viewer.scrollTop(0);
        $('body').css('overflow', 'auto');
    });

    $(document).on('click', '.wbs-gallery-viewer', function (e) {
        if (
            !$(e.target).closest('.wbs-viewer-img').length &&
            !$(e.target).closest('.wbs-viewer-close').length
        ) {
            $viewer.removeClass('active');
            $viewer.scrollTop(0);
            $('body').css('overflow', 'auto');
        }
    });


    // 커스텀 커서
    const cursor = document.querySelector(".cursor");

    document.addEventListener("mousemove", (e) => {
        if (!cursor) return;
        cursor.style.top = e.clientY + "px";
        cursor.style.left = e.clientX + "px";
    });

    const clickable = document.querySelectorAll(`
        .icon > div > div,
        .btn-close,
        #introduce .chat .reply .img,
        #banner .img div,
        #website .rpy-btn div,
        #website .rpy-bg .img,
        #portfolio a,
        .itd-viewer-close,
        .bnr-viewer-prev,
        .bnr-viewer-next,
        .bnr-viewer-close,
        .wbs-viewer-close,
        .close
    `);

    clickable.forEach(el => {
        el.addEventListener("mouseenter", () => {
            if (cursor) cursor.classList.add("hover");
        });

        el.addEventListener("mouseleave", () => {
            if (cursor) cursor.classList.remove("hover");
        });
    });


    // popup
    const overlay = document.querySelector(".popup-overlay");

    if (overlay) {
        const popups = overlay.querySelectorAll(".popup");
        const lastClose = overlay.querySelector(".popup3 .close");

        if (sessionStorage.getItem("popupClosed") !== "true") {
            overlay.style.display = "block";
            document.body.style.overflow = "hidden";

            setTimeout(() => {
                if (popups[0]) popups[0].style.display = "block";
            }, 250);

            setTimeout(() => {
                if (popups[1]) popups[1].style.display = "block";
            }, 370);

            setTimeout(() => {
                if (popups[2]) popups[2].style.display = "block";
            }, 490);
        }

        if (lastClose) {
            lastClose.addEventListener("click", () => {
                overlay.style.display = "none";
                document.body.style.overflow = "";

                popups.forEach((popup) => {
                    popup.style.display = "none";
                });

                sessionStorage.setItem("popupClosed", "true");
            });
        }
    }

});