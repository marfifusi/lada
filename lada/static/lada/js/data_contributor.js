/* Questionario del data contributor, tutto su una pagina: i passi si mostrano e si nascondono qui.
   L'invio finale non c'è ancora. */
(function ($) {
    /* Codici paese ISO alpha-2. I nomi li produce il browser in inglese americano. */
    var ISO_ALPHA2 = [
        "AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AR", "AS", "AT", "AU", "AW", "AX", "AZ",
        "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR",
        "BS", "BT", "BW", "BY", "BZ", "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM",
        "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ",
        "EC", "EE", "EG", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD",
        "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS", "GT", "GU", "GW",
        "GY", "HK", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IQ", "IR", "IS", "IT",
        "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ",
        "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME",
        "MF", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV",
        "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU",
        "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PN", "PR", "PS", "PT", "PW",
        "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG", "SH", "SI",
        "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX", "SY", "SZ", "TC", "TD",
        "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG",
        "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "XK", "YE", "YT",
        "ZA", "ZM", "ZW"
    ];

    /* Riempie un menu dei paesi: cinque voci in cima, una linea, poi l'elenco alfabetico completo. */
    function fillPlaces(select) {
        var names = new Intl.DisplayNames(["en-US"], { type: "region" });
        var places = ISO_ALPHA2.map(function (code) {
            var label;
            try {
                label = names.of(code);
            } catch (error) {
                return null;
            }
            /* Un codice senza nome leggibile non diventa una voce. */
            if (!label || label === code) {
                return null;
            }
            return { value: code, label: label };
        }).filter(Boolean);

        places.push({ value: "EU", label: "European Union" });
        places.sort(function (a, b) {
            return a.label.localeCompare(b.label, "en-US");
        });

        /* Svizzera, Francia, Germania, Italia e Unione Europea restano anche nell'elenco sotto: il doppione è voluto. */
        ["CH", "FR", "DE", "IT", "EU"].forEach(function (code) {
            appendPlace(select, places.find(function (place) {
                return place.value === code;
            }));
        });

        /* Linea non selezionabile. Nel menu nativo non si può disegnare un bordo vero. */
        var separator = document.createElement("option");
        separator.disabled = true;
        separator.value = "";
        separator.textContent = "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500";
        select.appendChild(separator);

        places.forEach(function (place) {
            appendPlace(select, place);
        });
    }

    /* Aggiunge una voce al menu dei paesi. */
    function appendPlace(select, place) {
        var option = document.createElement("option");
        option.value = place.value;
        option.textContent = place.label;
        select.appendChild(option);
    }

    /* Collega una delle quattro domande sulle azioni: No esclude gli altri vincoli, e viceversa. */
    function bindStep(prefix) {
        var $none = $("#" + prefix + "-none");
        var $purpose = $("#" + prefix + "-purpose");
        var $date = $("#" + prefix + "-date");
        var $place = $("#" + prefix + "-place");
        var $except = $("#" + prefix + "-except");
        var restrictions = [$purpose, $date, $place, $except];
        var purposePanel = "#" + prefix + "-purpose-panel";
        var datePanel = "#" + prefix + "-date-panel";
        var placePanel = "#" + prefix + "-place-panel";
        var exceptPanel = "#" + prefix + "-except-panel";

        /* Toglie solo gli scopi ancora modificabili. Quelli bloccati restano. */
        function clearPurposes() {
            $(purposePanel + " input:enabled").prop("checked", false);
        }

        /* Svuota la data, ma non se il campo è bloccato dalla domanda precedente. */
        function clearDateValue() {
            var $dateInput = $("#" + prefix + "-from-date");
            if ($date.prop("disabled")) {
                return;
            }
            $dateInput.val("");
        }

        /* Svuota il luogo, ma non se il menu è bloccato dalla domanda precedente. */
        function clearPlaceValue(kind, $box) {
            var $placeSelect = $("#" + prefix + "-" + kind + "-select");
            if ($box.prop("disabled")) {
                return;
            }
            $placeSelect.val("");
        }

        fillPlaces(document.getElementById(prefix + "-place-select"));
        fillPlaces(document.getElementById(prefix + "-except-select"));

        /* Firefox ignora lo spegnimento di un'altra casella fatto dentro change. Si rifà a clic finito. */
        function uncheckLater($box) {
            if (!$box.length || $box.prop("disabled")) {
                return;
            }
            setTimeout(function () {
                if (!$box.prop("disabled")) {
                    $box.prop("checked", false);
                }
            }, 0);
        }

        $none.on("change", function () {
            if (!this.checked) {
                return;
            }
            setTimeout(function () {
                restrictions.forEach(function ($box) {
                    if (!$box.prop("disabled")) {
                        $box.prop("checked", false);
                    }
                });
                showPanel(purposePanel, false, clearPurposes);
                showPanel(datePanel, false, clearDateValue);
                showPanel(placePanel, false, function () {
                    clearPlaceValue("place", $place);
                });
                showPanel(exceptPanel, false, function () {
                    clearPlaceValue("except", $except);
                });
            }, 0);
        });

        $purpose.on("change", function () {
            if (this.checked) {
                uncheckLater($none);
            }
            showPanel(purposePanel, this.checked, this.checked ? null : clearPurposes);
        });

        $date.on("change", function () {
            if (this.checked) {
                uncheckLater($none);
            }
            showPanel(datePanel, this.checked, this.checked ? null : clearDateValue);
        });

        /* Le due opzioni sul posto si escludono. Una già bloccata dalla domanda precedente non si tocca. */
        function choosePlaceKind(selected, other, selectedPanel, otherPanel) {
            if (selected.checked) {
                uncheckLater($none);
                if (!other.prop("disabled")) {
                    setTimeout(function () {
                        if (!other.prop("disabled")) {
                            other.prop("checked", false);
                        }
                        showPanel(otherPanel, false, function () {
                            clearPlaceValue(otherPanel === placePanel ? "place" : "except", other);
                        });
                    }, 0);
                }
            }
            showPanel(selectedPanel, selected.checked, selected.checked ? null : function () {
                clearPlaceValue(selectedPanel === placePanel ? "place" : "except", $(selected));
            });
        }

        $place.on("change", function () {
            choosePlaceKind(this, $except, placePanel, exceptPanel);
        });

        $except.on("change", function () {
            choosePlaceKind(this, $place, exceptPanel, placePanel);
        });

        /* Il massimo è inclusivo: una data successiva si cancella, lo stesso giorno resta valido. */
        $("#" + prefix + "-from-date").on("change", function () {
            if (this.max && this.value && this.value > this.max) {
                this.value = "";
            }
        });

        /* Vale solo per le modifiche dell'utente: un .prop o .val da codice non scatena change. */
        $("#step-" + prefix).on("change", "input, select", function () {
            resetFollowing(prefix);
            updateNext(prefix, actionHasChoice(prefix));
            var $error = $("#step-" + prefix + " .q-step-error");
            if ($error.length && !$error.prop("hidden")) {
                showStepError(prefix, missingAnswers(prefix));
            }
        });
    }

    /* Ordine a schermo delle quattro azioni. Una modifica azzera solo i passi successivi di questa lista.
       ShareAlike e le domande dopo Access restano fuori e non vanno azzerate. */
    var ACTION_STEPS = ["share", "distribute", "reproduce", "access"];

    /* Formatta una data ISO per la frase inglese "Not after …". UTC evita lo slittamento di un giorno. */
    function formatIsoDate(isoDate) {
        var parts = isoDate.split("-");
        var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
        return new Intl.DateTimeFormat("en", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        }).format(date);
    }

    /* Spunta e blocca una casella. Il campo nascosto serve perché un controllo disabilitato non viene inviato. */
    function lockChecked($input) {
        $input.prop("checked", true).prop("disabled", true);
        $input.closest(".q-option").addClass("is-locked");
        $("<input>", {
            type: "hidden",
            class: "q-lock-mirror",
            name: $input.attr("name"),
            value: $input.val(),
            "data-step": $input.closest("section").attr("id")
        }).appendTo("#contributor-questionnaire");
    }

    /* Toglie la spunta e blocca la casella, usata per No quando prima c'è già un vincolo. */
    function lockOff($input) {
        $input.prop("checked", false).prop("disabled", true);
        $input.closest(".q-option").addClass("is-locked");
    }

    /* Apre il sottomenu subito, senza animazione: la domanda successiva è ancora nascosta. */
    function showLockedPanel(panel) {
        var $panel = $(panel);
        $panel.stop(true, true);
        clearPanelMotion($panel);
        $panel.prop("hidden", false);
    }

    /* Sblocca una domanda e toglie i campi nascosti creati per i valori bloccati. */
    function releaseStep(prefix) {
        var $step = $("#step-" + prefix);
        $step.find(".is-locked").removeClass("is-locked");
        $step.find("input, select").prop("disabled", false);
        $("#" + prefix + "-from-date").removeAttr("min").removeAttr("max");
        $step.find(".q-date-hint").prop("hidden", true);
        $("#contributor-questionnaire .q-lock-mirror").filter(function () {
            return $(this).data("step") === "step-" + prefix;
        }).remove();
    }

    /* Copia sulla domanda i vincoli di quella subito precedente. Non scatena change, così non azzera le successive. */
    function syncFromPrevious(prefix) {
        var index = ACTION_STEPS.indexOf(prefix);
        /* La prima domanda e quelle fuori lista, come ShareAlike, non ereditano vincoli. */
        if (index <= 0) {
            return;
        }
        var previous = ACTION_STEPS[index - 1];
        releaseStep(prefix);

        var previousRestricted = $("#" + previous + "-purpose").prop("checked")
            || $("#" + previous + "-date").prop("checked")
            || $("#" + previous + "-place").prop("checked")
            || $("#" + previous + "-except").prop("checked");

        if (previousRestricted) {
            lockOff($("#" + prefix + "-none"));
        }

        var keptPurposes = $("#" + previous + "-purpose-panel input:checked").map(function () {
            return this.value;
        }).get();
        if (keptPurposes.length) {
            lockChecked($("#" + prefix + "-purpose"));
            /* Su Access il pannello ha q-not-shown: non compare, ma le caselle bloccate creano i campi che il form invia. */
            showLockedPanel("#" + prefix + "-purpose-panel");
            $("#" + prefix + "-purpose-panel input").each(function () {
                if (keptPurposes.indexOf(this.value) !== -1) {
                    lockChecked($(this));
                }
            });
        }

        /* Se prima è scelto un posto, l'altra opzione resta spenta e tutte e due si bloccano. */
        var inheritedKind = $("#" + previous + "-place").prop("checked") ? "place"
            : ($("#" + previous + "-except").prop("checked") ? "except" : "");
        var inheritedPlace = inheritedKind ? $("#" + previous + "-" + inheritedKind + "-select").val() : "";
        if (inheritedKind && inheritedPlace) {
            var otherKind = inheritedKind === "place" ? "except" : "place";
            lockChecked($("#" + prefix + "-" + inheritedKind));
            lockOff($("#" + prefix + "-" + otherKind));
            var $otherPanel = $("#" + prefix + "-" + otherKind + "-panel");
            $otherPanel.stop(true, true);
            clearPanelMotion($otherPanel);
            $otherPanel.prop("hidden", true);
            showLockedPanel("#" + prefix + "-" + inheritedKind + "-panel");
            var $placeSelect = $("#" + prefix + "-" + inheritedKind + "-select");
            $placeSelect.val(inheritedPlace).prop("disabled", true);
            /* Anche il menu disabilitato ha bisogno di un campo nascosto con lo stesso nome. */
            $("<input>", {
                type: "hidden",
                class: "q-lock-mirror",
                name: $placeSelect.attr("name"),
                value: inheritedPlace,
                "data-step": "step-" + prefix
            }).appendTo("#contributor-questionnaire");
        }

        if ($("#" + previous + "-date").prop("checked")) {
            var previousDate = $("#" + previous + "-from-date").val();
            if (previousDate) {
                var $currentDate = $("#" + prefix + "-from-date");
                lockChecked($("#" + prefix + "-date"));
                showLockedPanel("#" + prefix + "-date-panel");
                $currentDate.attr("max", previousDate);
                /* Resta una data già scelta se è uguale o precedente. Altrimenti si ricopia quella di prima. */
                if (!$currentDate.val() || $currentDate.val() > previousDate) {
                    $currentDate.val(previousDate);
                }
                var $hint = $("#" + prefix + "-date-panel .q-date-hint");
                if (!$hint.length) {
                    $hint = $("<p class='q-date-hint' hidden></p>").appendTo("#" + prefix + "-date-panel");
                }
                $hint.text("Not after " + formatIsoDate(previousDate) + ".").prop("hidden", false);
            }
        }
    }

    /* Svuota una domanda e chiude i sottomenu, senza animazione. */
    function resetStep(prefix) {
        releaseStep(prefix);
        var $step = $("#step-" + prefix);
        $step.find("input[type=checkbox]").prop("checked", false);
        $("#" + prefix + "-from-date").val("");
        $("#" + prefix + "-place-select").val("");
        $("#" + prefix + "-except-select").val("");
        ["purpose", "date", "place", "except"].forEach(function (kind) {
            var $panel = $("#" + prefix + "-" + kind + "-panel");
            $panel.stop(true, true);
            clearPanelMotion($panel);
            $panel.prop("hidden", true);
        });
        updateNext(prefix, false);
    }

    /* Elenca i dettagli mancanti: scopo senza scopi, data senza giorno, luogo ancora vuoto. */
    function missingAnswers(prefix) {
        var missing = [];
        if ($("#" + prefix + "-purpose").prop("checked") && $("#" + prefix + "-purpose-panel input:checked").length === 0) {
            missing.push("Select at least one purpose.");
        }
        if ($("#" + prefix + "-date").prop("checked") && !$("#" + prefix + "-from-date").val()) {
            missing.push("Choose a date.");
        }
        if (($("#" + prefix + "-place").prop("checked") && !$("#" + prefix + "-place-select").val())
                || ($("#" + prefix + "-except").prop("checked") && !$("#" + prefix + "-except-select").val())) {
            missing.push("Select a place.");
        }
        return missing;
    }

    /* Mostra gli errori sopra i bottoni, oppure li nasconde se non manca niente. */
    function showStepError(prefix, missing) {
        var $nav = $("#" + prefix + "-next").closest(".q-nav");
        var $error = $nav.children(".q-step-error");
        if (!$error.length) {
            $error = $("<p class='q-step-error' role='alert' hidden></p>");
            $nav.prepend($error);
        }
        $error.empty();
        if (!missing.length) {
            $error.prop("hidden", true);
            return;
        }
        missing.forEach(function (text) {
            $error.append($("<span></span>").text(text));
        });
        $error.prop("hidden", false);
    }

    /* Next controlla la domanda e, se è completa, apre la successiva. Senza un passo dopo, non avanza. */
    function bindActionNext(prefix, nextPrefix) {
        $("#" + prefix + "-next").on("click", function () {
            var missing = missingAnswers(prefix);
            showStepError(prefix, missing);
            if (missing.length || !nextPrefix) {
                return;
            }
            syncFromPrevious(nextPrefix);
            updateNext(nextPrefix, actionHasChoice(nextPrefix));
            fadeSwap($("#step-" + prefix), $("#step-" + nextPrefix), function () {
                $("#" + nextPrefix + "-title").trigger("focus");
            });
        });
    }

    /* Azzera solo le domande successive dentro ACTION_STEPS. Tornare indietro senza cambiare non passa di qui. */
    function resetFollowing(prefix) {
        var index = ACTION_STEPS.indexOf(prefix);
        /* Un prefisso fuori lista non deve cancellare nessuna domanda. */
        if (index < 0) {
            return;
        }
        for (var i = index + 1; i < ACTION_STEPS.length; i += 1) {
            resetStep(ACTION_STEPS[i]);
        }
    }

    /* Durata dello scorrimento dei sottomenu, più breve del cambio schermata. */
    var PANEL_MS = 320;

    /* Ripulisce gli stili messi solo per animare il sottomenu. */
    function clearPanelMotion($panel) {
        $panel.css({
            height: "",
            paddingTop: "",
            paddingBottom: "",
            marginTop: "",
            marginBottom: "",
            overflow: "",
            opacity: ""
        });
    }

    /* Misura il sottomenu aperto. Da nascosto l'altezza sarebbe zero e l'animazione non partirebbe. */
    function openBox($panel) {
        $panel.css({
            height: "auto",
            paddingTop: "",
            paddingBottom: "",
            marginTop: "",
            marginBottom: "",
            overflow: "visible"
        });
        var cs = window.getComputedStyle($panel[0]);
        return {
            height: cs.height,
            paddingTop: cs.paddingTop,
            paddingBottom: cs.paddingBottom,
            marginTop: cs.marginTop,
            marginBottom: cs.marginBottom,
            opacity: 1
        };
    }

    /* Legge altezza e margini attuali, così la chiusura parte da dov'è il pannello. */
    function currentBox($panel) {
        var cs = window.getComputedStyle($panel[0]);
        return {
            height: cs.height,
            paddingTop: cs.paddingTop,
            paddingBottom: cs.paddingBottom,
            marginTop: cs.marginTop,
            marginBottom: cs.marginBottom,
            opacity: parseFloat(cs.opacity)
        };
    }

    /* Fa comparire o sparire un sottomenu: sfuma e sposta il testo sotto. Vale per ogni domanda. */
    function showPanel(panel, visible, onHidden) {
        var $panel = $(panel);
        $panel.stop(true);

        if (visible) {
            var wasHidden = $panel.prop("hidden");
            var start;
            if (wasHidden) {
                $panel.prop("hidden", false);
                start = {
                    height: "0px",
                    paddingTop: "0px",
                    paddingBottom: "0px",
                    marginTop: "0px",
                    marginBottom: "0px",
                    opacity: 0
                };
            } else {
                start = currentBox($panel);
            }
            var end = openBox($panel);
            /* Si misura aperto, poi si riparte da zero: altrimenti il testo sotto non scorre. */
            $panel.css($.extend({ overflow: "hidden" }, start));
            $panel.animate(end, PANEL_MS, function () {
                clearPanelMotion($panel);
            });
            return;
        }

        if ($panel.prop("hidden")) {
            if (onHidden) {
                onHidden();
            }
            return;
        }

        $panel.css($.extend({ overflow: "hidden" }, currentBox($panel)));
        $panel.animate({
            height: 0,
            paddingTop: 0,
            paddingBottom: 0,
            marginTop: 0,
            marginBottom: 0,
            opacity: 0
        }, PANEL_MS, function () {
            clearPanelMotion($panel);
            $panel.prop("hidden", true);
            if (onHidden) {
                onHidden();
            }
        });
    }

    /* Una delle quattro azioni ha una scelta quando è spuntato No oppure un vincolo. */
    function actionHasChoice(prefix) {
        return $("#" + prefix + "-none, #" + prefix + "-purpose, #" + prefix + "-date, #" + prefix + "-place, #" + prefix + "-except")
            .filter(":checked").length > 0;
    }

    /* Next resta nascosto finché non c'è una risposta che fa proseguire. */
    function updateNext(prefix, visible) {
        fadeButton($("#" + prefix + "-next"), visible);
    }

    /* Per una domanda a scelta singola, Next compare con qualunque risposta scelta. */
    function bindVisibleNext(prefix) {
        function update() {
            updateNext(prefix, Boolean($("#step-" + prefix + " input[type=radio]:checked").val()));
        }
        $("#step-" + prefix).on("change", "input[type=radio]", update);
        update();
    }

    /* Sfumatura breve per i bottoni condizionali. Se la scelta cambia, riparte dall'opacità corrente. */
    function fadeButton($button, visible) {
        $button.stop(true).prop("disabled", !visible);
        if ($button.prop("hidden")) {
            if (!visible) {
                return;
            }
            $button.css("opacity", 0).prop("hidden", false);
        }
        $button.animate({ opacity: visible ? 1 : 0 }, 160, function () {
            $button.prop("hidden", !visible).css("opacity", "");
        });
    }

    /* Sfumatura in uscita, poi in entrata, sulla stessa pagina. jQuery animate resta attivo anche se il sistema chiede meno animazioni. */
    function fadeSwap($from, $to, onShown) {
        /* Un secondo clic durante la sfumatura non deve far partire un altro cambio. */
        if ($from.data("fading")) {
            return;
        }
        $from.data("fading", true);
        $from.stop(true).animate({ opacity: 0 }, 450, function () {
            $from.css("opacity", "").prop("hidden", true).removeData("fading");
            $to.stop(true).css("opacity", 0).prop("hidden", false);
            if (onShown) {
                onShown();
            }
            $to.animate({ opacity: 1 }, 450, function () {
                $to.css("opacity", "");
            });
        });
    }

    /* Passo da cui si è arrivati a Share modifications: Question 3 con No, oppure Question 4 con Yes. */
    var shareReturn = { step: "#step-people", focus: "#people-title" };

    /* Passa da una schermata all'altra e sposta il focus sul titolo di arrivo. */
    function goTo(fromSelector, toSelector, focusSelector) {
        fadeSwap($(fromSelector), $(toSelector), function () {
            $(focusSelector).trigger("focus");
        });
    }

    /* Apre Share modifications e ricorda la domanda a cui Back deve tornare. */
    function goToShare(fromPrefix) {
        shareReturn = { step: "#step-" + fromPrefix, focus: "#" + fromPrefix + "-title" };
        goTo("#step-" + fromPrefix, "#step-share", "#share-title");
    }

    /* Una domanda a scelta singola: senza risposta resta ferma, altrimenti segue la strada di quel valore. */
    function bindGate(prefix, routes, errorText) {
        $("#step-" + prefix).on("change", "input", function () {
            showStepError(prefix, []);
        });
        $("#" + prefix + "-next").on("click", function () {
            var choice = $("#step-" + prefix + " input[type=radio]:checked").val();
            if (!choice || !routes[choice]) {
                showStepError(prefix, [errorText]);
                return;
            }
            showStepError(prefix, []);
            routes[choice]();
        });
    }

    /* Back torna alla schermata indicata. */
    function bindBack(buttonId, fromSelector, toSelector, focusSelector) {
        $("#" + buttonId).on("click", function () {
            goTo(fromSelector, toSelector, focusSelector);
        });
    }

    /* Mostra o nasconde il Disclaimer sotto il riquadro, con la stessa sfumatura del cambio schermata. */
    function fadeDisclaimer(visible) {
        var $link = $("#contributor-disclaimer");
        $link.stop(true);
        if (visible) {
            $link.prop("hidden", false).css("opacity", 0).animate({ opacity: 1 }, 450, function () {
                $link.css("opacity", "");
            });
            return;
        }
        $link.animate({ opacity: 0 }, 450, function () {
            $link.css("opacity", "").prop("hidden", true);
        });
    }

    /* All'avvio collega le quattro domande e i bottoni. ShareAlike non è un'azione e non va in bindStep. */
    $(function () {
        bindStep("share");
        bindStep("distribute");
        bindStep("reproduce");
        bindStep("access");

        $("#start-questionnaire").on("click", function () {
            fadeDisclaimer(false);
            fadeSwap($("#contributor-intro"), $("#contributor-questionnaire"), function () {
                $("#copyright-title").trigger("focus");
            });
        });

        /* Question 0. Next c'è solo con Yes. No mostra il link sotto e non fa proseguire. */
        $("#copyright-help-link, #rights-help-link, #licensed-help-link").on("click", function (event) {
            event.preventDefault();
        });

        function updateCopyrightControls() {
            fadeButton($("#copyright-next"), $("#copyright-yes").prop("checked"));
            showPanel("#copyright-help", $("#copyright-no").prop("checked"));
        }

        $("#step-copyright").on("change", "input[name=copyright_known]", updateCopyrightControls);
        updateCopyrightControls();

        $("#copyright-next").on("click", function () {
            if (!$("#copyright-yes").prop("checked")) {
                return;
            }
            goTo("#step-copyright", "#step-rights", "#rights-title");
        });

        /* Question 1. Con I'm not sure resta qui e mostra il link al posto di Next. */
        function updateRightsControls() {
            var choice = $("#step-rights input[name=rights_holder]:checked").val();
            updateNext("rights", choice === "yes" || choice === "no");
            showPanel("#rights-help", choice === "unsure");
        }

        $("#step-rights").on("change", "input[name=rights_holder]", updateRightsControls);
        updateRightsControls();

        /* Yes salta alla 3, No va alla 2. */
        bindGate("rights", {
            yes: function () {
                goTo("#step-rights", "#step-people", "#people-title");
            },
            no: function () {
                goTo("#step-rights", "#step-licensed", "#licensed-title");
            }
        }, "Select an answer.");

        /* Question 2. Yes mostra il link, No la scritta. In entrambi i casi non si prosegue. */
        function updateLicensedControls() {
            var choice = $("#step-licensed input[name=existing_license]:checked").val();
            updateNext("licensed", false);
            showPanel("#licensed-help", choice === "yes");
            showPanel("#licensed-block-note", choice === "no");
        }

        $("#step-licensed").on("change", "input[name=existing_license]", updateLicensedControls);
        updateLicensedControls();

        /* Question 3. Yes va alla 4. No entra nella scelta della licenza. */
        bindVisibleNext("people");
        bindGate("people", {
            yes: function () {
                goTo("#step-people", "#step-permission", "#permission-title");
            },
            no: function () {
                goToShare("people");
            }
        }, "Select Yes or No.");

        /* Question 4. Yes entra nella scelta della licenza. No mostra la scritta e non prosegue. */
        function updatePermissionControls() {
            var choice = $("#step-permission input[name=personal_data_permission]:checked").val();
            updateNext("permission", choice === "yes");
            showPanel("#permission-block-note", choice === "no");
        }

        $("#step-permission").on("change", "input[name=personal_data_permission]", updatePermissionControls);
        updatePermissionControls();

        bindGate("permission", {
            yes: function () {
                goToShare("permission");
            }
        }, "Select Yes or No.");

        $("#copyright-back").on("click", function () {
            fadeSwap($("#contributor-questionnaire"), $("#contributor-intro"), function () {
                fadeDisclaimer(true);
                $("#start-questionnaire").trigger("focus");
            });
        });

        bindBack("rights-back", "#step-rights", "#step-copyright", "#copyright-title");
        bindBack("licensed-back", "#step-licensed", "#step-rights", "#rights-title");
        bindBack("people-back", "#step-people", "#step-rights", "#rights-title");
        bindBack("permission-back", "#step-permission", "#step-people", "#people-title");

        bindActionNext("share", "distribute");
        bindActionNext("distribute", "reproduce");
        bindActionNext("reproduce", "access");
        bindActionNext("access", "sharealike");
        bindActionNext("sharealike", null);
        bindVisibleNext("sharealike");

        $("#share-back").on("click", function () {
            goTo("#step-share", shareReturn.step, shareReturn.focus);
        });

        $("#distribute-back").on("click", function () {
            fadeSwap($("#step-distribute"), $("#step-share"), function () {
                $("#share-title").trigger("focus");
            });
        });

        $("#reproduce-back").on("click", function () {
            fadeSwap($("#step-reproduce"), $("#step-distribute"), function () {
                $("#distribute-title").trigger("focus");
            });
        });

        $("#access-back").on("click", function () {
            fadeSwap($("#step-access"), $("#step-reproduce"), function () {
                $("#reproduce-title").trigger("focus");
            });
        });

        $("#sharealike-back").on("click", function () {
            fadeSwap($("#step-sharealike"), $("#step-access"), function () {
                $("#access-title").trigger("focus");
            });
        });

        /* L'invio unico arriva solo alla fine: per ora il form non parte. */
        $("#contributor-questionnaire").on("submit", function (event) {
            event.preventDefault();
        });
    });
}(jQuery));
