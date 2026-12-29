/* Questionario del data contributor, tutto su una pagina: i passi si mostrano e si nascondono qui.
   Search invia il form alla pagina search. */
/* Chiusura su jQuery: tutto il questionario vive qui dentro. */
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
        /* Access non ha più il menu dei luoghi. */
        if (!select) {
            return;
        }
        var names = new Intl.DisplayNames(["en-US"], { type: "region" });
        /* Trasforma ogni codice ISO nel nome inglese del paese, se il browser lo conosce. */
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
        /* Ordina i paesi per nome, in inglese americano. */
        places.sort(function (a, b) {
            return a.label.localeCompare(b.label, "en-US");
        });

        /* Svizzera, Francia, Germania, Italia e Unione Europea restano anche nell'elenco sotto: il doppione è voluto. */
        ["CH", "FR", "DE", "IT", "EU"].forEach(function (code) {
            /* Cerca il paese da mettere in cima al menu. */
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

        /* Poi aggiunge l'elenco alfabetico completo. */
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

    /* Suffisso della lista: place per i luoghi ammessi, except per quelli esclusi. */
    function placeListId(prefix, kind) {
        return prefix + "-" + kind + "-list";
    }

    /* Id del menu a tendina dei luoghi, distinti tra ammessi ed esclusi. */
    function placeSelectId(prefix, kind) {
        return prefix + "-" + kind + "-select";
    }

    /* Codici già in lista, nell'ordine di aggiunta. */
    function selectedCodes(prefix, kind) {
        /* Legge il codice di ogni riga già presente in lista. */
        return $("#" + placeListId(prefix, kind) + " .q-place-item").map(function () {
            return $(this).attr("data-code");
        }).get();
    }

    /* Codici già in lista per "Only in certain places". */
    function selectedPlaceCodes(prefix) {
        return selectedCodes(prefix, "place");
    }

    /* Nome visibile del luogo, preso dal menu già riempito. */
    function placeLabel(prefix, kind, code) {
        /* Cerca nel menu la voce con quel codice. */
        var label = $("#" + placeSelectId(prefix, kind) + " option").filter(function () {
            return this.value === code;
        }).first().text();
        return label || code;
    }

    /* I luoghi già in lista restano nel menu, ma non si possono aggiungere di nuovo. */
    function refreshPlaceOptions(prefix, kind) {
        var selected = selectedCodes(prefix, kind);
        /* Disabilita nel menu i luoghi già scelti. */
        $("#" + placeSelectId(prefix, kind) + " option").each(function () {
            if (!this.value) {
                return;
            }
            this.disabled = selected.indexOf(this.value) !== -1;
        });
    }

    /* Il menu visibile non ha name: l'invio porta solo i luoghi della lista. */
    function syncPlaceFields(prefix, kind) {
        var $panel = $("#" + prefix + "-" + kind + "-panel");
        $panel.children("input.q-place-value").remove();
        /* Un campo nascosto per ogni luogo in lista, così il form li invia. */
        selectedCodes(prefix, kind).forEach(function (code) {
            $("<input>", {
                type: "hidden",
                class: "q-place-value",
                name: kind === "except" ? prefix + "_except_place" : prefix + "_place",
                value: code
            }).appendTo($panel);
        });
    }

    /* Una riga della lista. Quelle bloccate arrivano dalla domanda precedente e non si tolgono. */
    function appendPlaceItem(prefix, kind, code, locked) {
        var label = placeLabel(prefix, kind, code);
        var $item = $("<li>", {
            "class": "q-place-item" + (locked ? " is-locked" : ""),
            "data-code": code
        });
        $item.append($("<span></span>").text(label));
        if (!locked) {
            $item.append($("<button>", {
                type: "button",
                "class": "q-place-remove",
                "aria-label": "Remove " + label
            }).text("\u00d7"));
        }
        $("#" + placeListId(prefix, kind)).append($item);
    }

    /* Ricostruisce la lista: prima i luoghi bloccati, poi quelli ancora modificabili. */
    function setPlaceList(prefix, kind, lockedCodes, openCodes) {
        $("#" + placeListId(prefix, kind)).empty();
        /* Prima i luoghi ereditati e bloccati. */
        lockedCodes.forEach(function (code) {
            appendPlaceItem(prefix, kind, code, true);
        });
        /* Poi quelli ancora modificabili, se non sono già tra i bloccati. */
        openCodes.forEach(function (code) {
            if (lockedCodes.indexOf(code) === -1) {
                appendPlaceItem(prefix, kind, code, false);
            }
        });
        refreshPlaceOptions(prefix, kind);
        syncPlaceFields(prefix, kind);
    }

    /* Aggiunge un luogo scelto dal menu, se non c'è già. */
    function addPlace(prefix, kind, code) {
        if (!code || selectedCodes(prefix, kind).indexOf(code) !== -1) {
            return;
        }
        appendPlaceItem(prefix, kind, code, false);
        refreshPlaceOptions(prefix, kind);
        syncPlaceFields(prefix, kind);
    }

    /* Toglie un luogo, ma solo se non è bloccato dalla domanda precedente. */
    function removePlace(prefix, kind, code) {
        /* Trova la riga della lista con quel codice. */
        var $item = $("#" + placeListId(prefix, kind) + " .q-place-item").filter(function () {
            return $(this).attr("data-code") === code;
        });
        if (!$item.length || $item.hasClass("is-locked")) {
            return;
        }
        $item.remove();
        refreshPlaceOptions(prefix, kind);
        syncPlaceFields(prefix, kind);
    }

    /* Dopo una modifica, azzera le domande successive e aggiorna Next e gli errori. */
    function notifyActionChange(prefix) {
        resetFollowing(prefix);
        updateNext(prefix, actionHasChoice(prefix));
        var $error = $("#step-" + prefix + " .q-step-error");
        if ($error.length && !$error.prop("hidden")) {
            showStepError(prefix, missingAnswers(prefix));
        }
    }

    /* Collega una delle quattro domande sulle azioni: No esclude gli altri vincoli, e viceversa. */
    function bindStep(prefix) {
        var $none = $("#" + prefix + "-none");
        var $purpose = $("#" + prefix + "-purpose");
        var $date = $("#" + prefix + "-date");
        var $place = $("#" + prefix + "-place");
        var $except = $("#" + prefix + "-except");
        /* Tiene solo i vincoli che questa domanda ha davvero, perché Access non ha i luoghi. */
        var restrictions = [$purpose, $date, $place, $except].filter(function ($box) {
            return $box.length;
        });
        var purposePanel = "#" + prefix + "-purpose-panel";
        var datePanel = "#" + prefix + "-date-panel";
        var placePanel = "#" + prefix + "-place-panel";
        var exceptPanel = "#" + prefix + "-except-panel";
        /* Access non ha i vincoli sul luogo. */
        var hasPlace = $place.length > 0;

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

        applyDateBounds(prefix);

        /* Svuota il luogo, ma non se il vincolo è bloccato dalla domanda precedente. */
        function clearPlaceValue(kind, $box) {
            if ($box.prop("disabled")) {
                return;
            }
            setPlaceList(prefix, kind, [], []);
            $("#" + prefix + "-" + kind + "-select").val("");
        }

        if (hasPlace) {
            fillPlaces(document.getElementById(prefix + "-place-select"));
            fillPlaces(document.getElementById(prefix + "-except-select"));

            /* Scegliere un luogo dal menu lo aggiunge subito alla lista. */
            ["place", "except"].forEach(function (kind) {
                /* Scegliere un luogo dal menu lo aggiunge subito alla lista. */
                $("#" + prefix + "-" + kind + "-select").on("change", function () {
                    var code = this.value;
                    if (!code || this.disabled) {
                        return;
                    }
                    addPlace(prefix, kind, code);
                    this.value = "";
                    notifyActionChange(prefix);
                });

                /* Il pulsante × toglie il luogo, se non è bloccato. */
                $("#" + prefix + "-" + kind + "-list").on("click", ".q-place-remove", function () {
                    removePlace(prefix, kind, $(this).closest(".q-place-item").attr("data-code"));
                    notifyActionChange(prefix);
                });
            });
        }

        /* Firefox ignora lo spegnimento di un'altra casella fatto dentro change. Si rifà a clic finito. */
        function uncheckLater($box) {
            if (!$box.length || $box.prop("disabled")) {
                return;
            }
            /* Lo spegnimento avviene dopo il change, altrimenti Firefox lo ignora. */
            setTimeout(function () {
                if (!$box.prop("disabled")) {
                    $box.prop("checked", false);
                }
            }, 0);
        }

        /* No spegne gli altri vincoli e chiude i sottomenu. */
        $none.on("change", function () {
            if (!this.checked) {
                return;
            }
            /* Si aspetta la fine del clic, poi si spengono i vincoli e si chiudono i pannelli. */
            setTimeout(function () {
                /* Toglie la spunta solo dai vincoli ancora modificabili. */
                restrictions.forEach(function ($box) {
                    if (!$box.prop("disabled")) {
                        $box.prop("checked", false);
                    }
                });
                showPanel(purposePanel, false, clearPurposes);
                showPanel(datePanel, false, clearDateValue);
                if (hasPlace) {
                    /* Chiude il pannello dei luoghi ammessi e poi svuota la lista. */
                    showPanel(placePanel, false, function () {
                        /* Dopo la chiusura si svuota la lista dei luoghi ammessi. */
                        clearPlaceValue("place", $place);
                    });
                    /* Chiude il pannello dei luoghi esclusi e poi svuota la lista. */
                    showPanel(exceptPanel, false, function () {
                        /* Dopo la chiusura si svuota la lista dei luoghi esclusi. */
                        clearPlaceValue("except", $except);
                    });
                }
            }, 0);
        });

        /* Lo scopo apre o chiude il pannello e spegne No. */
        $purpose.on("change", function () {
            if (this.checked) {
                uncheckLater($none);
            }
            showPanel(purposePanel, this.checked, this.checked ? null : clearPurposes);
        });

        /* La data apre o chiude il pannello e spegne No. */
        $date.on("change", function () {
            if (this.checked) {
                uncheckLater($none);
                applyDateBounds(prefix, $("#" + prefix + "-from-date").attr("max"));
            }
            showPanel(datePanel, this.checked, this.checked ? null : clearDateValue);
        });

        /* Le due opzioni sul posto si escludono. Una già bloccata dalla domanda precedente non si tocca. */
        function choosePlaceKind(selected, other, selectedPanel, otherPanel) {
            if (selected.checked) {
                uncheckLater($none);
                if (!other.prop("disabled")) {
                    /* Dopo il clic si spegne l'altra opzione sul luogo e si chiude il suo pannello. */
                    setTimeout(function () {
                        if (!other.prop("disabled")) {
                            other.prop("checked", false);
                        }
                        /* A pannello chiuso si svuota la lista dell'opzione spenta. */
                        showPanel(otherPanel, false, function () {
                            /* Chiudendo l'altro pannello si svuota la lista corrispondente. */
                            clearPlaceValue(otherPanel === placePanel ? "place" : "except", other);
                        });
                    }, 0);
                }
            }
            /* Apre il pannello scelto; se si toglie la spunta, a chiusura svuota la lista. */
            showPanel(selectedPanel, selected.checked, selected.checked ? null : function () {
                /* Togliendo la spunta si svuota la lista di questo vincolo. */
                clearPlaceValue(selectedPanel === placePanel ? "place" : "except", $(selected));
            });
        }

        if (hasPlace) {
            /* Only in certain places esclude Except in certain places. */
            $place.on("change", function () {
                choosePlaceKind(this, $except, placePanel, exceptPanel);
            });

            /* Except in certain places esclude Only in certain places. */
            $except.on("change", function () {
                choosePlaceKind(this, $place, exceptPanel, placePanel);
            });
        }

        /* Il minimo è oggi in Svizzera. Il massimo, se c'è, è inclusivo: lo stesso giorno resta valido. */
        $("#" + prefix + "-from-date").on("change", function () {
            /* Se la data esce dai limiti, il campo si svuota. */
            applyDateBounds(prefix, this.max || "");
            if (this.value && this.min && this.value < this.min) {
                this.value = "";
            }
            if (this.max && this.value && this.value > this.max) {
                this.value = "";
            }
        });

        /* Vale solo per le modifiche dell'utente: un .prop o .val da codice non scatena change.
           I menu dei luoghi hanno già il loro gestore, che aggiunge il luogo alla lista. */
        $("#step-" + prefix).on("change", "input, select", function () {
            /* I menu dei luoghi hanno già il loro gestore. */
            if (this.id === prefix + "-place-select" || this.id === prefix + "-except-select") {
                return;
            }
            notifyActionChange(prefix);
        });
    }

    /* Ordine a schermo delle quattro azioni. Una modifica azzera solo i passi successivi di questa lista.
       ShareAlike e le domande dopo Access restano fuori e non vanno azzerate. */
    var ACTION_STEPS = ["share", "distribute", "reproduce", "access"];

    /* Oggi in Svizzera, nel formato del campo date. Europe/Zurich segue CET e CEST. */
    function todayCet() {
        return new Intl.DateTimeFormat("en-CA", {
            timeZone: "Europe/Zurich",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());
    }

    /* La data non può essere prima di oggi. Se c'è un massimo ereditato, resta anche quello. */
    function applyDateBounds(prefix, maxDate) {
        var today = todayCet();
        var $input = $("#" + prefix + "-from-date");
        var max = maxDate || "";
        $input.attr("min", today);
        if (max && max < today) {
            max = today;
        }
        if (max) {
            $input.attr("max", max);
        } else {
            $input.removeAttr("max");
        }
        if ($input.val() && ($input.val() < today || (max && $input.val() > max))) {
            $input.val(max && max >= today ? max : today);
        }
        showDateHint(prefix, today, max);
    }

    /* Mostra il vincolo di oggi e, se c'è, quello della domanda precedente. */
    function showDateHint(prefix, today, maxDate) {
        var $panel = $("#" + prefix + "-date-panel");
        var $hint = $panel.find(".q-date-hint");
        var text = "Not before " + formatIsoDate(today) + ".";
        if (!$hint.length) {
            $hint = $("<p class='q-date-hint' hidden></p>").appendTo($panel);
        }
        if (maxDate) {
            text += " Not after " + formatIsoDate(maxDate) + ".";
        }
        $hint.text(text).prop("hidden", false);
    }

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
        var openPlaces = selectedPlaceCodes(prefix);
        var openExcepts = selectedCodes(prefix, "except");
        $step.find(".is-locked").removeClass("is-locked");
        $step.find("input, select").prop("disabled", false);
        $("#" + prefix + "-from-date").removeAttr("max");
        applyDateBounds(prefix);
        /* Toglie i campi nascosti creati per i valori bloccati di questa domanda. */
        $("#contributor-questionnaire .q-lock-mirror").filter(function () {
            return $(this).data("step") === "step-" + prefix;
        }).remove();
        /* I luoghi tornano modificabili: il vincolo, se serve ancora, lo rimette syncFromPrevious. */
        if ($("#" + prefix + "-place-list").length) {
            setPlaceList(prefix, "place", [], openPlaces);
            setPlaceList(prefix, "except", [], openExcepts);
        }
    }

    /* Copia sulla domanda i vincoli di quella subito precedente. Non scatena change, così non azzera le successive. */
    function syncFromPrevious(prefix) {
        var index = ACTION_STEPS.indexOf(prefix);
        /* La prima domanda e quelle fuori lista, come ShareAlike, non ereditano vincoli. */
        if (index <= 0) {
            return;
        }
        var previous = ACTION_STEPS[index - 1];
        /* I luoghi aggiunti qui restano, se la domanda precedente non li ha già vincolati. */
        var keptPlaces = selectedPlaceCodes(prefix);
        var keptExcepts = selectedCodes(prefix, "except");
        var exceptWasChecked = $("#" + prefix + "-except").prop("checked");
        releaseStep(prefix);

        /* Su Access No dipende solo dalla data precedente: senza data, No resta cliccabile. */
        var hasPlace = $("#" + prefix + "-place").length > 0;
        var previousRestricted = prefix === "access"
            ? $("#" + previous + "-date").prop("checked")
            : ($("#" + previous + "-purpose").prop("checked")
                || $("#" + previous + "-date").prop("checked")
                || (hasPlace && ($("#" + previous + "-place").prop("checked")
                    || $("#" + previous + "-except").prop("checked"))));

        if (previousRestricted) {
            lockOff($("#" + prefix + "-none"));
        }

        /* Scopi già scelti nella domanda precedente, da ereditare e bloccare. */
        var keptPurposes = $("#" + previous + "-purpose-panel input:checked").map(function () {
            return this.value;
        }).get();
        if (keptPurposes.length) {
            lockChecked($("#" + prefix + "-purpose"));
            /* Su Access il pannello ha q-not-shown: non compare, ma le caselle bloccate creano i campi che il form invia. */
            showLockedPanel("#" + prefix + "-purpose-panel");
            /* Blocca gli scopi ereditati; gli altri restano spenti. */
            $("#" + prefix + "-purpose-panel input").each(function () {
                if (keptPurposes.indexOf(this.value) !== -1) {
                    lockChecked($(this));
                }
            });
        }

        /* Se prima è scelto un posto, l'altra opzione resta spenta e tutte e due si bloccano.
           Access non eredita i luoghi. */
        var inheritedKind = $("#" + previous + "-place").prop("checked") ? "place"
            : ($("#" + previous + "-except").prop("checked") ? "except" : "");
        var inheritedPlaces = inheritedKind === "place" ? selectedPlaceCodes(previous) : [];
        var inheritedExcepts = inheritedKind === "except" ? selectedCodes(previous, "except") : [];
        if (hasPlace && inheritedKind === "place" && inheritedPlaces.length) {
            lockChecked($("#" + prefix + "-place"));
            lockOff($("#" + prefix + "-except"));
            var $exceptPanel = $("#" + prefix + "-except-panel");
            $exceptPanel.stop(true, true);
            clearPanelMotion($exceptPanel);
            $exceptPanel.prop("hidden", true);
            showLockedPanel("#" + prefix + "-place-panel");
            /* I luoghi di prima restano selezionati e bloccati. Quelli aggiunti qui si possono ancora togliere. */
            var extraPlaces = keptPlaces.filter(function (code) {
                /* Tiene solo i luoghi aggiunti in questa domanda. */
                return inheritedPlaces.indexOf(code) === -1;
            });
            setPlaceList(prefix, "place", inheritedPlaces, extraPlaces);
            $("#" + prefix + "-place-select").prop("disabled", false);
        } else if (hasPlace && inheritedKind === "except" && inheritedExcepts.length) {
            lockChecked($("#" + prefix + "-except"));
            lockOff($("#" + prefix + "-place"));
            var $placePanel = $("#" + prefix + "-place-panel");
            $placePanel.stop(true, true);
            clearPanelMotion($placePanel);
            $placePanel.prop("hidden", true);
            showLockedPanel("#" + prefix + "-except-panel");
            /* Al contrario: non si aggiungono luoghi, ma si possono togliere quelli già esclusi. */
            var remainingExcepts = exceptWasChecked
                /* Se Except era già spuntato, si tengono solo i luoghi ancora ammessi dal vincolo precedente. */
                ? keptExcepts.filter(function (code) {
                    /* Restano solo i luoghi esclusi già presenti nella domanda precedente. */
                    return inheritedExcepts.indexOf(code) !== -1;
                })
                : inheritedExcepts;
            setPlaceList(prefix, "except", [], remainingExcepts);
            $("#" + prefix + "-except-select").prop("disabled", true);
        }

        if ($("#" + previous + "-date").prop("checked")) {
            var previousDate = $("#" + previous + "-from-date").val();
            if (previousDate) {
                var $currentDate = $("#" + prefix + "-from-date");
                var today = todayCet();
                var maxDate = previousDate < today ? today : previousDate;
                lockChecked($("#" + prefix + "-date"));
                showLockedPanel("#" + prefix + "-date-panel");
                applyDateBounds(prefix, maxDate);
                /* Resta una data già scelta se è tra oggi e il massimo. Altrimenti si ricopia il massimo. */
                if (!$currentDate.val() || $currentDate.val() > maxDate || $currentDate.val() < today) {
                    $currentDate.val(maxDate);
                }
            }
        }
    }

    /* Svuota una domanda e chiude i sottomenu, senza animazione. */
    function resetStep(prefix) {
        releaseStep(prefix);
        var $step = $("#step-" + prefix);
        $step.find("input[type=checkbox]").prop("checked", false);
        $("#" + prefix + "-from-date").val("");
        if ($("#" + prefix + "-place-list").length) {
            $("#" + prefix + "-place-select").val("");
            setPlaceList(prefix, "place", [], []);
            $("#" + prefix + "-except-select").val("");
            setPlaceList(prefix, "except", [], []);
        }
        /* Chiude tutti i sottomenu di questa domanda. */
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
        } else if ($("#" + prefix + "-date").prop("checked") && $("#" + prefix + "-from-date").val() < todayCet()) {
            missing.push("Choose a date that is not before today.");
        }
        if ($("#" + prefix + "-place").prop("checked") && selectedPlaceCodes(prefix).length === 0) {
            missing.push("Select at least one place.");
        }
        if ($("#" + prefix + "-except").prop("checked") && selectedCodes(prefix, "except").length === 0) {
            missing.push("Select at least one place.");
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
        /* Ogni messaggio mancante diventa una riga dell'avviso. */
        missing.forEach(function (text) {
            $error.append($("<span></span>").text(text));
        });
        $error.prop("hidden", false);
    }

    /* Next controlla la domanda e, se è completa, apre la successiva. Senza un passo dopo, non avanza. */
    function bindActionNext(prefix, nextPrefix) {
        /* Al clic, Next valida la domanda e solo dopo apre la successiva. */
        $("#" + prefix + "-next").on("click", function () {
            var missing = missingAnswers(prefix);
            showStepError(prefix, missing);
            if (missing.length || !nextPrefix) {
                return;
            }
            syncFromPrevious(nextPrefix);
            updateNext(nextPrefix, actionHasChoice(nextPrefix));
            /* Passa alla domanda successiva e poi porta il focus sul suo titolo. */
            fadeSwap($("#step-" + prefix), $("#step-" + nextPrefix), function () {
                /* A cambio finito, il focus va sul titolo della domanda nuova. */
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
            /* Apre il sottomenu animando altezza e opacità. */
            $panel.animate(end, PANEL_MS, function () {
                /* A animazione finita si tolgono gli stili temporanei. */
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
        /* Chiude il sottomenu animando altezza e opacità fino a zero. */
        $panel.animate({
            height: 0,
            paddingTop: 0,
            paddingBottom: 0,
            marginTop: 0,
            marginBottom: 0,
            opacity: 0
        /* A chiusura, nasconde il pannello e pulisce gli stili. */
        }, PANEL_MS, function () {
            /* A chiusura finita il pannello torna nascosto e si esegue l'eventuale pulizia. */
            clearPanelMotion($panel);
            $panel.prop("hidden", true);
            if (onHidden) {
                onHidden();
            }
        });
    }

    /* Una delle quattro azioni ha una scelta quando è spuntato No oppure un vincolo.
       Su Access contano solo No e la data: gli scopi ereditati restano nascosti. */
    function actionHasChoice(prefix) {
        if (prefix === "access") {
            return $("#access-none, #access-date").filter(":checked").length > 0;
        }
        return $("#" + prefix + "-none, #" + prefix + "-purpose, #" + prefix + "-date, #" + prefix + "-place, #" + prefix + "-except")
            .filter(":checked").length > 0;
    }

    /* Next resta nascosto finché non c'è una risposta che fa proseguire. */
    function updateNext(prefix, visible) {
        fadeButton($("#" + prefix + "-next"), visible);
    }

    /* Per una domanda a scelta singola, Next compare con qualunque risposta scelta. */
    function bindVisibleNext(prefix) {
        /* Mostra Next appena c'è una risposta selezionata. */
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
                /* Next era già nascosto: aggiorna comunque i pallini, nel caso la risposta sia cambiata. */
                updateProgress();
                return;
            }
            $button.css("opacity", 0).prop("hidden", false);
        }
        /* Sfuma il bottone in entrata o in uscita. */
        $button.animate({ opacity: visible ? 1 : 0 }, 160, function () {
            /* A sfumatura finita il bottone resta visibile o nascosto, senza opacità residua. */
            $button.prop("hidden", !visible).css("opacity", "");
        });
        /* I pallini successivi dipendono da Next: se sparisce, non si salta più avanti. */
        updateProgress();
    }

    /* Next conta come visibile solo se c'è, non è nascosto e non è disabilitato. */
    function currentNextAllowsForward($section) {
        var $next = $section.find(".q-nav button[id$='-next']");
        return $next.length > 0 && !$next.prop("hidden") && !$next.prop("disabled");
    }

    /* Indietro sempre, se già raggiunto. Avanti solo se Next è visibile sulla domanda corrente. */
    function canOpenProgressStep(step, current, nextAllowsForward) {
        if (!reachedSteps[step] || step === current) {
            return false;
        }
        if (step < current) {
            return true;
        }
        return nextAllowsForward;
    }

    /* Durata della sfumatura di una domanda, uguale al ridimensionamento del riquadro. */
    var SWAP_MS = 450;

    /* Porta il riquadro all'altezza della nuova domanda, così breadcrumbs e footer non saltano. */
    function animatePanelHeight(startHeight) {
        var $box = $(".contributor-panel");
        $box.css("height", "auto");
        var endHeight = $box.outerHeight();
        /* Se l'altezza non cambia, si toglie subito il blocco messo per la misura. */
        if (Math.abs(endHeight - startHeight) < 2) {
            $box.css({ height: "", overflow: "" });
            return;
        }
        $box.css({ height: startHeight, overflow: "hidden" });
        /* Anima l'altezza del riquadro verso quella della nuova domanda. */
        $box.stop(true).animate({ height: endHeight }, SWAP_MS, function () {
            /* A ridimensionamento finito il riquadro torna ad altezza automatica. */
            $box.css({ height: "", overflow: "" });
        });
    }

    /* Sfumatura in uscita, poi in entrata, sulla stessa pagina. jQuery animate resta attivo anche se il sistema chiede meno animazioni. */
    function fadeSwap($from, $to, onShown) {
        /* Un secondo clic durante la sfumatura non deve far partire un altro cambio. */
        if ($from.data("fading")) {
            return;
        }
        $from.data("fading", true);
        /* Il tratto si colora piano, nello stesso tempo della sfumatura della domanda. */
        animateProgressFill($from, $to, 900);
        var startHeight = $(".contributor-panel").outerHeight();
        /* Fa sparire la domanda corrente, poi mostra quella di arrivo. */
        $from.stop(true).animate({ opacity: 0 }, SWAP_MS, function () {
            /* A uscita finita si nasconde la domanda di partenza e si mostra quella di arrivo. */
            /* Si tiene l'altezza di prima mentre si cambia domanda, poi si anima verso quella nuova. */
            $(".contributor-panel").css({ height: startHeight, overflow: "hidden" });
            $from.css("opacity", "").prop("hidden", true).removeData("fading");
            $to.stop(true).css("opacity", 0).prop("hidden", false);
            updateProgress();
            if (onShown) {
                onShown();
            }
            animatePanelHeight(startHeight);
            /* Fa comparire la nuova domanda. */
            $to.animate({ opacity: 1 }, SWAP_MS, function () {
                /* A entrata finita si toglie l'opacità temporanea. */
                $to.css("opacity", "");
            });
        });
    }

    /* Passo da cui si è arrivati a Share modifications: Question 3 con No, oppure Question 4 con Yes. */
    var shareReturn = { step: "#step-people", focus: "#people-title" };

    /* Passa da una schermata all'altra e sposta il focus sul titolo di arrivo. */
    function goTo(fromSelector, toSelector, focusSelector) {
        /* Cambia schermata e, a sfumatura finita, sposta il focus. */
        fadeSwap($(fromSelector), $(toSelector), function () {
            /* A cambio finito il focus va sul titolo di arrivo. */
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
        /* Cambiare risposta toglie l'errore precedente. */
        $("#step-" + prefix).on("change", "input", function () {
            showStepError(prefix, []);
        });
        /* Next resta fermo se manca la risposta, altrimenti segue la strada di quel valore. */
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
        /* Il clic su Back riporta alla schermata indicata. */
        $("#" + buttonId).on("click", function () {
            goTo(fromSelector, toSelector, focusSelector);
        });
    }

    /* Tappa 1-9 come i titoli. Le sottodomande 2.1 e 3.1 restano sul pallino della domanda superiore. */
    var PROGRESS_STEPS = {
        "step-copyright": 1,
        "step-rights": 2,
        "step-licensed": 2,
        "step-people": 3,
        "step-permission": 3,
        "step-share": 4,
        "step-distribute": 5,
        "step-reproduce": 6,
        "step-access": 7,
        "step-sharealike": 8,
        "step-attribution": 9
    };

    /* Schermata principale di ogni pallino. Un clic torna alla domanda superiore, non alla sottodomanda. */
    var PROGRESS_TARGETS = {
        1: { step: "#step-copyright", focus: "#copyright-title" },
        2: { step: "#step-rights", focus: "#rights-title" },
        3: { step: "#step-people", focus: "#people-title" },
        4: { step: "#step-share", focus: "#share-title" },
        5: { step: "#step-distribute", focus: "#distribute-title" },
        6: { step: "#step-reproduce", focus: "#reproduce-title" },
        7: { step: "#step-access", focus: "#access-title" },
        8: { step: "#step-sharealike", focus: "#sharealike-title" },
        9: { step: "#step-attribution", focus: "#attribution-title" }
    };

    /* Domande già raggiunte con Next. Restano cliccabili anche se si torna indietro. */
    var reachedSteps = { 1: true };
    /* Segmenti in corso di colorazione: updateProgress non deve riempirli di colpo. */
    var animatingSegments = {};

    /* All'avvio o al riavvio, i pallini tornano al primo e i tratti si svuotano. */
    function resetReachedSteps() {
        reachedSteps = { 1: true };
        animatingSegments = {};
        $("#contributor-progress .q-progress-step").removeClass("is-linked is-filling is-complete is-jumpable is-current");
        /* Ferma un riempimento ancora in corso e riporta la barra a zero. */
        $("#contributor-progress .q-progress-fill").stop(true, true).css("width", "0");
    }

    /* Colora i pallini già percorsi e il tratto fino alla domanda corrente. */
    function updateProgress() {
        var $progress = $("#contributor-progress");
        /* La domanda corrente è la prima section ancora visibile. */
        var $current = $("#contributor-questionnaire section").filter(function () {
            return !this.hidden;
        }).first();
        var current = PROGRESS_STEPS[$current.attr("id")] || 0;
        var questionnaireOpen = !$("#contributor-questionnaire").prop("hidden");
        var nextAllowsForward = questionnaireOpen && currentNextAllowsForward($current);

        if (questionnaireOpen && current) {
            reachedSteps[current] = true;
        }

        $progress.prop("hidden", !questionnaireOpen);
        /* Aggiorna ogni pallino: colore, cliccabilità e numero o spunta. */
        $progress.find(".q-progress-step").each(function () {
            var step = Number($(this).attr("data-step"));
            var reached = questionnaireOpen && Boolean(reachedSteps[step]);
            var complete = reached && step !== current;
            var jumpable = questionnaireOpen && canOpenProgressStep(step, current, nextAllowsForward);
            var $dot = $(this).find(".q-progress-dot");
            $(this).toggleClass("is-complete", complete);
            $(this).toggleClass("is-jumpable", jumpable);
            $(this).toggleClass("is-current", questionnaireOpen && step === current);
            /* Durante il riempimento la larghezza la muove l'animazione, non questo aggiornamento. */
            if (!animatingSegments[step]) {
                var linked = questionnaireOpen && Boolean(reachedSteps[step + 1]);
                $(this).toggleClass("is-linked", linked);
                $(this).find(".q-progress-fill").css("width", linked ? "100%" : "0");
            }
            $dot.text(complete ? "\u2713" : String(step));
            if (questionnaireOpen && step === current) {
                $(this).attr("aria-current", "step");
            } else {
                $(this).removeAttr("aria-current");
            }
            if (jumpable) {
                $(this).attr({
                    role: "button",
                    tabindex: "0",
                    "aria-label": "Go to " + $(this).find(".q-progress-label").text()
                });
            } else {
                $(this).removeAttr("role").removeAttr("tabindex").removeAttr("aria-label");
            }
        });
        centerCurrentProgress();
    }

    /* Su schermo stretto la riga scorre, così il pallino attuale resta al centro quando si può. */
    function centerCurrentProgress() {
        var progress = document.getElementById("contributor-progress");
        var current = progress.querySelector(".q-progress-step.is-current");
        var progressBox;
        var currentBox;
        var delta;
        if (progress.hidden || !current) {
            return;
        }
        progressBox = progress.getBoundingClientRect();
        currentBox = current.getBoundingClientRect();
        delta = (currentBox.left + currentBox.width / 2) - (progressBox.left + progressBox.width / 2);
        progress.scrollTo({
            left: progress.scrollLeft + delta,
            behavior: "smooth"
        });
    }

    /* Durante lo scambio di domanda, colora il tratto dal pallino di partenza a quello di arrivo. */
    function animateProgressFill($from, $to, duration) {
        var fromStep = PROGRESS_STEPS[$from.attr("id")];
        var toStep = PROGRESS_STEPS[$to.attr("id")];
        var step;
        var segments = [];
        /* Tornare indietro, o restare sullo stesso pallino, non colora niente. */
        if (!fromStep || !toStep || toStep <= fromStep) {
            return;
        }
        for (step = fromStep; step < toStep; step += 1) {
            /* Un tratto già pieno resta pieno: si anima solo quello ancora vuoto. */
            if (!$(".q-progress-step[data-step='" + step + "']").hasClass("is-linked")) {
                segments.push(step);
            }
        }
        if (!segments.length) {
            return;
        }
        /* Ogni tratto vuoto si colora in sequenza. */
        segments.forEach(function (segment, index) {
            var $step = $(".q-progress-step[data-step='" + segment + "']");
            var $fill = $step.find(".q-progress-fill");
            /* Se si saltano più pallini, il tempo si divide tra i tratti. */
            var each = duration / segments.length;
            animatingSegments[segment] = true;
            $step.removeClass("is-linked").addClass("is-filling");
            $fill.stop(true, true).css("width", "0");
            /* Ogni tratto parte dopo il precedente, così il riempimento è in sequenza. */
            window.setTimeout(function () {
                /* La barra cresce da sinistra a destra, in modo lineare. */
                $fill.animate({ width: "100%" }, each, "linear", function () {
                    /* A riempimento finito il tratto resta pieno e smette di essere in animazione. */
                    animatingSegments[segment] = false;
                    $step.removeClass("is-filling").addClass("is-linked");
                    $fill.css("width", "100%");
                });
            }, index * each);
        });
    }

    /* Porta a una domanda già attraversata. Avanti solo se Next è visibile. */
    function goToProgressStep(step) {
        var target = PROGRESS_TARGETS[step];
        /* Parte dalla domanda attualmente visibile. */
        var $from = $("#contributor-questionnaire section").filter(function () {
            return !this.hidden;
        }).first();
        var current = PROGRESS_STEPS[$from.attr("id")] || 0;
        if (!target || !$from.length) {
            return;
        }
        if ($from.attr("id") === target.step.slice(1)) {
            return;
        }
        /* Dalla sottodomanda il pallino corrente riporta alla domanda superiore. */
        if (step === current) {
            goTo("#" + $from.attr("id"), target.step, target.focus);
            return;
        }
        if (!canOpenProgressStep(step, current, currentNextAllowsForward($from))) {
            return;
        }
        goTo("#" + $from.attr("id"), target.step, target.focus);
    }

    /* Mostra o nasconde il Disclaimer sotto il riquadro, con la stessa sfumatura del cambio schermata. */
    function fadeDisclaimer(visible) {
        var $link = $("#contributor-disclaimer");
        $link.stop(true);
        if (visible) {
            /* Fa comparire il Disclaimer con una sfumatura. */
            $link.prop("hidden", false).css("opacity", 0).animate({ opacity: 1 }, 450, function () {
                /* A comparsa finita si toglie l'opacità temporanea. */
                $link.css("opacity", "");
            });
            return;
        }
        /* Fa sparire il Disclaimer con una sfumatura. */
        $link.animate({ opacity: 0 }, 450, function () {
            /* A scomparsa finita il link torna nascosto. */
            $link.css("opacity", "").prop("hidden", true);
        });
    }

    /* All'avvio collega le quattro domande e i bottoni. ShareAlike non è un'azione e non va in bindStep. */
    $(function () {
        bindStep("share");
        bindStep("distribute");
        bindStep("reproduce");
        bindStep("access");

        /* Start apre il questionario dalla prima domanda e nasconde il Disclaimer. */
        $("#start-questionnaire").on("click", function () {
            resetReachedSteps();
            fadeDisclaimer(false);
            /* A questionario aperto aggiorna i pallini e porta il focus sulla prima domanda. */
            fadeSwap($("#contributor-intro"), $("#contributor-questionnaire"), function () {
                updateProgress();
                $("#copyright-title").trigger("focus");
            });
        });

        /* Un clic su un pallino già raggiungibile porta a quella domanda. */
        $("#contributor-progress").on("click", ".q-progress-step.is-jumpable", function () {
            goToProgressStep(Number($(this).attr("data-step")));
        });

        /* Invio o spazio su un pallino fanno lo stesso del clic. */
        $("#contributor-progress").on("keydown", ".q-progress-step.is-jumpable", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                goToProgressStep(Number($(this).attr("data-step")));
            }
        });

        /* Se cambia la larghezza, si recentra il pallino attuale. */
        $(window).on("resize", function () {
            centerCurrentProgress();
        });

        /* Question 0. Next c'è solo con Yes. No mostra il link sotto e non fa proseguire. */
        function updateCopyrightControls() {
            fadeButton($("#copyright-next"), $("#copyright-yes").prop("checked"));
            showPanel("#copyright-help", $("#copyright-no").prop("checked"));
        }

        $("#step-copyright").on("change", "input[name=copyright_known]", updateCopyrightControls);
        updateCopyrightControls();

        /* Next della domanda 0 apre la domanda sui diritti, solo se è scelto Yes. */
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
            /* Yes salta la domanda sulla licenza già esistente. */
            yes: function () {
                goTo("#step-rights", "#step-people", "#people-title");
            },
            /* No apre la domanda sulla licenza già esistente. */
            no: function () {
                goTo("#step-rights", "#step-licensed", "#licensed-title");
            }
        }, "Select an answer.");

        /* Question 2. Yes mostra il testo sul riuso, No la scritta. In entrambi i casi non si prosegue. */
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
            /* Yes apre la domanda sul permesso per i dati personali. */
            yes: function () {
                goTo("#step-people", "#step-permission", "#permission-title");
            },
            /* No entra nella scelta della licenza. */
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
            /* Yes entra nella scelta della licenza. */
            yes: function () {
                goToShare("permission");
            }
        }, "Select Yes or No.");

        /* Back dalla prima domanda torna all'introduzione e rimostra il Disclaimer. */
        $("#copyright-back").on("click", function () {
            /* A ritorno sull'introduzione aggiorna i pallini, rimostra il Disclaimer e riporta il focus su Start. */
            fadeSwap($("#contributor-questionnaire"), $("#contributor-intro"), function () {
                updateProgress();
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
        bindVisibleNext("sharealike");

        /* ShareAlike apre Attribution details. I campi di quella domanda restano facoltativi. */
        $("#sharealike-next").on("click", function () {
            goTo("#step-sharealike", "#step-attribution", "#attribution-title");
        });

        /* Back da Share modifications torna alla domanda da cui si è arrivati. */
        $("#share-back").on("click", function () {
            goTo("#step-share", shareReturn.step, shareReturn.focus);
        });

        /* Back da Distribute torna a Share. */
        $("#distribute-back").on("click", function () {
            /* A cambio finito il focus torna sul titolo di Share. */
            fadeSwap($("#step-distribute"), $("#step-share"), function () {
                $("#share-title").trigger("focus");
            });
        });

        /* Back da Reproduce torna a Distribute. */
        $("#reproduce-back").on("click", function () {
            /* A cambio finito il focus torna sul titolo di Distribute. */
            fadeSwap($("#step-reproduce"), $("#step-distribute"), function () {
                $("#distribute-title").trigger("focus");
            });
        });

        /* Back da Access torna a Reproduce. */
        $("#access-back").on("click", function () {
            /* A cambio finito il focus torna sul titolo di Reproduce. */
            fadeSwap($("#step-access"), $("#step-reproduce"), function () {
                $("#reproduce-title").trigger("focus");
            });
        });

        /* Back da ShareAlike torna ad Access. */
        $("#sharealike-back").on("click", function () {
            /* A cambio finito il focus torna sul titolo di Access. */
            fadeSwap($("#step-sharealike"), $("#step-access"), function () {
                $("#access-title").trigger("focus");
            });
        });

        bindBack("attribution-back", "#step-attribution", "#step-sharealike", "#sharealike-title");

        /* Solo Search può inviare il questionario. Un Invio su un altro passo non parte. */
        $("#contributor-questionnaire").on("submit", function (event) {
            var nativeEvent = event.originalEvent;
            var submitter = nativeEvent && nativeEvent.submitter;
            var fromSearch = submitter
                ? submitter.id === "attribution-search"
                : !$("#step-attribution").prop("hidden");
            if (!fromSearch) {
                event.preventDefault();
            }
        });
    });
}(jQuery));
