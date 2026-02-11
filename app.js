
(function () {

  function qs(selector, root) {
    var base = root || document;
    return base.querySelector(selector);
  }

  function qsa(selector, root) {
    var base = root || document;
    return Array.prototype.slice.call(base.querySelectorAll(selector));
  }


  function initSegmented() {
    var segmentedBlocks = qsa('[data-segmented]');

    segmentedBlocks.forEach(function (seg) {
      var items = qsa('.segmented__item', seg);

      items.forEach(function (btn) {
        btn.addEventListener('click', function () {
          // нет активности на кнопках
          items.forEach(function (x) {
            x.classList.remove('is-active');
          });

          // активная нажата которая
          btn.classList.add('is-active');

          // переключение вкладок(этаж ит.д.)
          if (seg.hasAttribute('data-screen-tabs')) {
            var tab = btn.getAttribute('data-tab');
            var pages = qsa('[data-floor]');

            pages.forEach(function (p) {
              var floor = p.getAttribute('data-floor');
              var shouldHide = floor !== tab;
              p.classList.toggle('is-hidden', shouldHide);
            });
          }
        });
      });
    });
  }

 
  function openOverlay(overlay) {
    if (!overlay) {
      return;
    }

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');

 
    var focusable = overlay.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusable && typeof focusable.focus === 'function') {
      focusable.focus();
    }
  }

  function closeOverlay(overlay) {
    if (!overlay) {
      return;
    }

    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function initOverlays() {
    // открыть
    qsa('[data-open-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selector = btn.getAttribute('data-open-modal');
        var overlay = qs(selector);
        openOverlay(overlay);
      });
    });

    // закрыть
    qsa('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var overlay = btn.closest('.overlay');
        closeOverlay(overlay);
      });
    });

    // закрытие вне оверлей и по кнопке escape - не обязательно
    // qsa('.overlay').forEach(function (ov) {
    //   ov.addEventListener('click', function (e) {
    //     if (e.target === ov) {
    //       closeOverlay(ov);
    //     }
    //   });

    //   window.addEventListener('keydown', function (e) {
    //     if (e.key === 'Escape' && ov.classList.contains('is-open')) {
    //       closeOverlay(ov);
    //     }
    //   });
    // });
  }

 //+-
  function initSteppers() {
    qsa('[data-stepper]').forEach(function (stepper) {

      var minAttr = stepper.getAttribute('data-min');
      var maxAttr = stepper.getAttribute('data-max');
      var valAttr = stepper.getAttribute('data-value');

      var min = (minAttr === null) ? 0 : Number(minAttr);
      var max = (maxAttr === null) ? 100 : Number(maxAttr);
      var value = (valAttr === null) ? 0 : Number(valAttr);

      var valueEl = qs('[data-stepper-value]', stepper);

      function clamp(n, a, b) {
        return Math.max(a, Math.min(b, n));
      }

      function render() {
        value = clamp(value, min, max);

        if (valueEl) {
          valueEl.textContent = String(value);
        }

        stepper.setAttribute('data-value', String(value));
      }

      var decBtn = qs('[data-stepper-dec]', stepper);
      var incBtn = qs('[data-stepper-inc]', stepper);

      if (decBtn) {
        decBtn.addEventListener('click', function () {
          value = value - 1;
          render();
        });
      }

      if (incBtn) {
        incBtn.addEventListener('click', function () {
          value = value + 1;
          render();
        });
      }

      render();
    });
  }


  function initThermostats() {

    function clamp(n, a, b) {
      return Math.max(a, Math.min(b, n));
    }

    qsa('[data-thermo]').forEach(function (root) {

      var minAttr = root.getAttribute('data-min');
      var maxAttr = root.getAttribute('data-max');
      var valAttr = root.getAttribute('data-value');

      var min = (minAttr === null) ? 10 : Number(minAttr);
      var max = (maxAttr === null) ? 30 : Number(maxAttr);
      var value = (valAttr === null) ? 20 : Number(valAttr);

      var color = root.getAttribute('data-color') || '#e5552f';

      var range = qs('.thermo__range', root);
      var valueEl = qs('[data-thermo-value]', root);
      var subEl = qs('[data-thermo-sub]', root);

      var dial = qs('.thermo__dial', root);
      if (dial) {
        dial.style.pointerEvents = 'none';
      }

      if (range) {
        range.min = String(min);
        range.max = String(max);
        range.value = String(value);
        range.style.accentColor = color;
      }

      function render() {
        value = clamp(value, min, max);

        root.setAttribute('data-value', String(value));

        if (range) {
          range.value = String(value);
        }

        if (valueEl) {
          valueEl.textContent = String(value);
        }

        //универсальная температура в начале
        if (subEl) {
          subEl.textContent = String(clamp(value + 2, min, max));
        }
      }

      // + и - рядом с термостатом
      var decBtn = qs('[data-thermo-dec]', root);
      var incBtn = qs('[data-thermo-inc]', root);

      if (decBtn) {
        decBtn.addEventListener('click', function () {
          value = value - 1;
          render();
        });
      }

      if (incBtn) {
        incBtn.addEventListener('click', function () {
          value = value + 1;
          render();
        });
      }

      // range-слайдер
      if (range) {
        range.addEventListener('input', function () {
          value = Number(range.value);
          render();
        });
      }

      render();
    });
  }


//виджеты
  function initQuickActions() {

    function makeClickable(el, onClick) {
      if (!el) {
        return;
      }

      el.addEventListener('click', function () {
        onClick();
      });

      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      });
    }

    function setActive(card, isActive) {
      if (!card) {
        return;
      }

      if (isActive) {
        card.classList.add('qaCard--active');
        card.setAttribute('aria-pressed', 'true');
      } else {
        card.classList.remove('qaCard--active');
        card.setAttribute('aria-pressed', 'false');
      }
    }

    var cards = qsa('.qaCard[data-qa]');

    cards.forEach(function (card) {
      var type = card.getAttribute('data-qa');

      
      if (type === 'doorActive' || type === 'doorLock') {
        return;
      }

      // пришли и ушли из дома, подсвечивается только один
      if (type === 'home' || type === 'away') {
        makeClickable(card, function () {
          cards.forEach(function (x) {
            var t = x.getAttribute('data-qa');
            if (t === 'home' || t === 'away') {
              setActive(x, false);
            }
          });

          setActive(card, true);
        });
        return;
      }


      makeClickable(card, function () {
        var isNowActive = !card.classList.contains('qaCard--active');
        setActive(card, isNowActive);
      });
    });
  }


// вкл и выкл на виджетах
  function initChipToggles() {

    function setStepperEnabled(card, enabled) {
      if (!card) {
        return;
      }

      var steppers = qsa('[data-stepper]', card);

      steppers.forEach(function (st) {
        var btns = qsa('.stepper__btn', st);
        btns.forEach(function (b) {
          b.disabled = !enabled;
        });

       
        if (enabled) {
          st.style.opacity = '1';
        } else {
          st.style.opacity = '0.55';
        }
      });
    }

    qsa('[data-chip-toggle]').forEach(function (chip) {

      function toggle() {
        var isActive = chip.classList.contains('chip--active');

        if (isActive) {
          chip.classList.remove('chip--active');
          chip.setAttribute('aria-pressed', 'false');
        } else {
          chip.classList.add('chip--active');
          chip.setAttribute('aria-pressed', 'true');
        }

        var card = chip.closest('.card');
        setStepperEnabled(card, !isActive);
      }

      chip.addEventListener('click', toggle);

      chip.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

// яркость 
  function initYardLight() {
    var sheet = qs('#yardLightSheet');
    var range = qs('[data-yardlight-range]', sheet);
    var valueEl = qs('[data-yardlight-value]', sheet);
    var power = qs('[data-yardlight-power]', sheet);

    var qaCard = qs('.qaCard[data-qa="yardLight"]');

    function render() {
      var v = Number(range.value);
      var isOn = power.checked;

      if (valueEl) {
        valueEl.textContent = String(v);
      }

    
      var label = power.closest('.switch').querySelector('.muted');
      if (label) {
        label.textContent = isOn ? 'Включено' : 'Выключено';
      }

      // подсвечивает виджет если свет включен
      if (qaCard) {
        if (isOn && v > 0) {
          qaCard.classList.add('qaCard--active');
        } else {
          qaCard.classList.remove('qaCard--active');
        }
      }
    }

    if (range) {
      range.addEventListener('input', render);
    }

    if (power) {
      power.addEventListener('change', render);
    }

    render();
  }

// открытие закрытие ворот
  function initGateLock() {
    var sheet = qs('#gateLockSheet');
    var sw = qs('[data-gatelock]', sheet);
    var textEl = qs('[data-gatelock-text]', sheet);

    var qaCard = qs('.qaCard[data-qa="gateLock"]');

    function render() {
      var locked = sw.checked;

      if (textEl) {
        textEl.textContent = locked ? 'Закрыто' : 'Открыто';
      }

      if (qaCard) {
        if (locked) {
          qaCard.classList.add('qaCard--active');
        } else {
          qaCard.classList.remove('qaCard--active');
        }
      }
    }

    if (sw) {
      sw.addEventListener('change', render);
    }

    render();
  }

  

 //дверь открыть и закрыть
  function initDoor() {
    var sheet = qs('#doorSheet');
    if (!sheet) {
      return;
    }

    var power = qs('[data-door-power]', sheet);
    var lock = qs('[data-door-lock]', sheet);

    var powerText = qs('[data-door-power-text]', sheet);
    var lockText = qs('[data-door-lock-text]', sheet);

    var cardPower = qs('.qaCard[data-qa="doorActive"]');
    var cardLock = qs('.qaCard[data-qa="doorLock"]');

    var cardPowerText = qs('[data-dooractive-text]');
    var cardLockText = qs('[data-doorlock-text]');

    function makeCardClickable(card, onClick) {
      if (!card) {
        return;
      }

      card.addEventListener('click', function () {
        onClick();
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      });
    }

    function render() {
      var isOn = power ? power.checked : false;
      var isLocked = lock ? lock.checked : false;


      if (powerText) {
        powerText.textContent = isOn ? 'Активна' : 'Не активна';
      }

      if (lockText) {
        lockText.textContent = isLocked ? 'Заблокирована' : 'Открыта';
      }

      // открыть дверку
      if (cardPower) {
        if (isOn) {
          cardPower.classList.add('qaCard--active');
          cardPower.setAttribute('aria-pressed', 'true');
        } else {
          cardPower.classList.remove('qaCard--active');
          cardPower.setAttribute('aria-pressed', 'false');
        }
      }

      if (cardPowerText) {
        cardPowerText.textContent = isOn ? 'Дверь активна' : 'Активировать дверь';
      }

      // закрыть дверку
      if (cardLock) {
        if (isOn && isLocked) {
          cardLock.classList.add('qaCard--active');
          cardLock.setAttribute('aria-pressed', 'true');
        } else {
          cardLock.classList.remove('qaCard--active');
          cardLock.setAttribute('aria-pressed', 'false');
        }
      }

      if (cardLockText) {
        if (!isOn) {
          cardLockText.textContent = 'Сначала активируй дверь';
        } else {
          cardLockText.textContent = isLocked ? 'Дверь заблокирована' : 'Заблокировать дверь';
        }
      }
    }

 // переключение по виджетам и подсветка
    if (cardPower && power) {
      makeCardClickable(cardPower, function () {
        power.checked = !power.checked;
        render();
      });
    }

    if (cardLock && lock && power) {
      makeCardClickable(cardLock, function () {
        if (!power.checked) {
          return;
        }
        lock.checked = !lock.checked;
        render();
      });
    }

// слушатели
    if (power) {
      power.addEventListener('change', render);
    }

    if (lock) {
      lock.addEventListener('change', render);
    }

    render();
  }

// температура в детских 1,2,3
  function initKidsComfort() {
    var sheet = qs('#kidsComfortSheet');
    if (!sheet) {
      return;
    }

    var titleRoom = qs('[data-comfort-room-title]', sheet);
    var valueEl = qs('[data-comfort-value]', sheet);
    var range = qs('[data-comfort-range]', sheet);

    // начальная температура
    var temps = {
      1: 22,
      2: 22,
      3: 22
    };

    var currentRoom = 1;

    function setCardValue(room, value) {
      var el = qs('[data-comfort-card-value="' + String(room) + '"]');
      if (el) {
        el.textContent = String(value);
      }
    }

//фукнция отрисовки
    function render() {
      if (titleRoom) {
        titleRoom.textContent = String(currentRoom);
      }

      var v = temps[currentRoom];

      if (valueEl) {
        valueEl.textContent = String(v);
      }

      if (range) {
        range.value = String(v);
      }

     
      setCardValue(currentRoom, v);

      var card = qs('.qaCard[data-qa="kidsComfort' + String(currentRoom) + '"]');
      if (card) {
        card.classList.add('qaCard--active');
      }
    }

    // при нажатии на виджет условие десткая или нет
    qsa('.qaCard[data-open-modal="#kidsComfortSheet"]').forEach(function (card) {
      card.addEventListener('click', function () {
        var roomAttr = card.getAttribute('data-room');
        var roomNum = Number(roomAttr);

        if (!roomNum) {
          roomNum = 1;
        }

        currentRoom = roomNum;
        render();
      });
    });

    if (range) {
      range.addEventListener('input', function () {
        var v = Number(range.value);
        temps[currentRoom] = v;
        render();
      });
    }

    //отрисовка в начале
    render();
  }

//вызов функций
  initSegmented();
  initOverlays();
  initSteppers();
  initThermostats();
  initQuickActions();
  initChipToggles();
  initYardLight();
  initGateLock();
  initDoor();
  initKidsComfort();

})();
