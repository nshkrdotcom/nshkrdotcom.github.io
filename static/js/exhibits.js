(function () {
  "use strict";

  var el = function (id) { return document.getElementById(id); };
  var reducedMotion = function () {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  /* =========================================================================
     1. SUB EXPLORER & COUPLED FAILURE SIMULATOR (/projects/sub/)
     ========================================================================= */
  var subExplorer = el("sub-explorer");
  if (subExplorer) {
    var subFaults = el("sub-faults");
    var subState = { lifetime: "independent", placement: "remote", interaction: "hybrid", fault: "none", touched: false };
    var labelOf = function (s) { return s === "custody_only" ? "Custody-only" : s.charAt(0).toUpperCase() + s.slice(1); };

    var updateSub = function () {
      var ind = subState.lifetime === "independent";
      var rem = subState.placement === "remote";
      var mode = subState.interaction;
      var hasManagedBytes = mode !== "custody_only";

      var satBtn = subFaults && subFaults.querySelector("button[data-fault='block_output']");
      if (satBtn) {
        satBtn.disabled = !hasManagedBytes;
        if (!hasManagedBytes && subState.fault === "block_output") {
          subState.fault = "none";
          var fBtns = subFaults.querySelectorAll("button[data-fault]");
          for (var i = 0; i < fBtns.length; i++) {
            fBtns[i].setAttribute("aria-pressed", fBtns[i].getAttribute("data-fault") === "none" ? "true" : "false");
          }
        }
      }

      var combo = labelOf(subState.lifetime) + " \u00b7 " + labelOf(subState.placement) + " \u00b7 " + labelOf(mode);
      el("sub-config-badge").textContent = combo + (subState.fault === "none" ? "" : " \u00b7 Fault: " + subState.fault.replace("_", " "));
      if (el("sub-fault-heading")) el("sub-fault-heading").textContent = "FAULT ON: " + combo.toUpperCase();

      // Local hides SubAgent gate cleanly while keeping Worker & Guardian cards fixed at x=724 (w=384)!
      el("sub-right-host-label").textContent = rem ? "REMOTE EXECUTION HOST" : "LOCAL OS BOUNDARY (OUTSIDE BEAM)";
      el("sub-m-host").textContent = rem ? "REMOTE EXECUTION HOST" : "LOCAL OS BOUNDARY";
      el("sub-agent-box").style.display = rem ? "" : "none";
      el("sub-agent-hop").style.display = rem ? "" : "none";
      el("sub-ctrl-line").setAttribute("x2", rem ? "564" : "716");

      el("sub-daemon-name").textContent = (ind ? "SUBD_IND" : "SUBD") + " (RUST)";
      el("sub-daemon-mode").textContent = ind ? "Independent" : "Direct";
      el("sub-daemon-title").textContent = ind ? "Independent Guardian" : "Direct Guardian";
      el("sub-daemon-desc").textContent = ind ? "Holds process within lease and ring bounds." : "Initiates stop when BEAM or lease ends.";
      el("sub-m-daemon").textContent = (ind ? "subd_ind" : "subd") + (rem ? " via SubAgent" : " (local port)");
      el("sub-m-daemon-desc").textContent = ind ? "Holds process across VM restarts." : "Initiates stop on VM exit.";

      el("sub-ctrl-desc").textContent = ind ? "Writes launch intent before start." : "Ties workload to this VM lifetime.";
      el("sub-wire-ctrl-label").textContent = rem ? "mTLS CONTROL" : "ERLANG PORT";
      el("sub-m-ctrl").textContent = rem ? "mTLS control to SubAgent" : "Local Erlang port";

      var wireApp = el("sub-wire-app");
      var wireDiag = el("sub-wire-diag");
      var mAppWire = el("sub-m-app-wire");
      var directWireName = rem ? "DIRECT APP mTLS 1.3" : "LOCAL IPC SOCKET";

      if (mode === "managed") {
        wireApp.style.display = "none";
        mAppWire.style.display = "none";
        wireDiag.style.display = "";
        el("sub-wire-diag-label").textContent = "MANAGED STDIO";
        el("sub-app-desc").textContent = "Streams bounded stdio via Sub.";
        el("sub-worker-desc").textContent = "Pipes backpressured by guardian.";
        el("sub-m-app").textContent = "Managed stdin/stdout via Sub";
        el("sub-m-bus").textContent = rem ? "mTLS CONTROL + MANAGED STDIO" : "PORT CONTROL + MANAGED STDIO";
      } else if (mode === "custody_only") {
        wireApp.style.display = "";
        mAppWire.style.display = "";
        wireDiag.style.display = "none";
        el("sub-wire-app-label").textContent = directWireName;
        el("sub-app-desc").textContent = "Speaks own socket; no managed stdio.";
        el("sub-worker-desc").textContent = "Null pipe engine; guardian owns life.";
        el("sub-m-app").textContent = "Direct socket; zero guardian pipes";
        el("sub-m-bus").textContent = "CONTROL + " + directWireName;
      } else {
        wireApp.style.display = "";
        mAppWire.style.display = "";
        wireDiag.style.display = "";
        el("sub-wire-diag-label").textContent = "DIAGNOSTICS";
        el("sub-wire-app-label").textContent = directWireName;
        el("sub-app-desc").textContent = "Direct socket; stderr via guardian.";
        el("sub-worker-desc").textContent = "Direct RPC + captured diagnostics.";
        el("sub-m-app").textContent = "Direct socket + captured stderr";
        el("sub-m-bus").textContent = "CONTROL + DIRECT WIRE + STDERR";
      }

      el("sub-out-owner").innerHTML =
        "<code>" + (ind ? "subd_ind" : "subd") + "</code> " +
        (rem ? "behind remote <code>SubAgent</code>" : "over a local Erlang port") +
        "; Linux process group (or root) / Windows Job.";
      el("sub-out-bytes").textContent =
        mode === "managed"
          ? "All stdin, stdout, and stderr chunks cross bounded, cursor-acknowledged guardian pipes."
          : mode === "custody_only"
          ? "Lifecycle control and exit facts only. No stream engine or byte buffer is allocated."
          : "Lifecycle control and bounded diagnostic output; application traffic uses its own direct channel.";
      el("sub-out-loss").textContent =
        ind
          ? "Guardian keeps the OS process within its lease and retention rules; direct application channels follow their own session authority."
          : "Port closure or remote lease expiry initiates teardown; physical exit and confirmed containment cleanup are observed separately.";
      el("sub-out-recover").textContent =
        ind
          ? "Original session ID, incarnation, containment" + (hasManagedBytes ? ", and retained output cursor" : "") + ". Old SDK sessions and handles do not carry over."
          : "No process takeover by design; callers wait for confirmed containment cleanup before reusing exclusive resources.";

      var nodes = ["sub-node-app", "sub-node-ctrl", "sub-node-worker", "sub-m-node-app", "sub-m-node-ctrl", "sub-m-node-worker"];
      for (var n = 0; n < nodes.length; n++) el(nodes[n]).classList.remove("exhibit-node-dead");
      var wires = ["sub-ctrl-line", "sub-app-line", "sub-diag-line", "sub-m-ctrl-wire", "sub-m-app-wire", "sub-local-bind"];
      for (var w = 0; w < wires.length; w++) el(wires[w]).classList.remove("exhibit-wire-cut", "exhibit-wire-stalled");

      el("sub-ctrl-status").textContent = "CONTROLLER";
      el("sub-worker-status").textContent = "WORKLOAD";
      el("sub-m-ctrl-title").textContent = "Sub Runtime";
      el("sub-m-worker-title").textContent = "External Process";
      el("sub-worker-rect").removeAttribute("stroke-dasharray");

      var eff = "Normal operation across " + combo + ".";
      var tru = "Control, containment, and selected channels operate within declared budgets.";

      if (subState.fault === "kill_beam") {
        el("sub-node-app").classList.add("exhibit-node-dead");
        el("sub-node-ctrl").classList.add("exhibit-node-dead");
        el("sub-m-node-app").classList.add("exhibit-node-dead");
        el("sub-m-node-ctrl").classList.add("exhibit-node-dead");
        el("sub-ctrl-line").classList.add("exhibit-wire-cut");
        el("sub-app-line").classList.add("exhibit-wire-cut");
        el("sub-m-ctrl-wire").classList.add("exhibit-wire-cut");
        el("sub-m-app-wire").classList.add("exhibit-wire-cut");
        el("sub-local-bind").classList.add("exhibit-wire-cut");
        el("sub-ctrl-status").textContent = "BEAM HALTED";
        el("sub-m-ctrl-title").textContent = "Sub Runtime (halted)";
        if (!ind) {
          el("sub-node-worker").classList.add("exhibit-node-dead");
          el("sub-m-node-worker").classList.add("exhibit-node-dead");
          el("sub-worker-status").textContent = "STOPPING -> CLEANUP";
          el("sub-m-worker-title").textContent = "External Process (stopping)";
          eff = rem
            ? "The BEAM dies. Remote Direct lease expiry initiates teardown on the remote host once the grant horizon elapses."
            : "The BEAM dies. Local port EOF initiates immediate teardown of the Linux root/group or Windows Job.";
          tru = "Teardown initiation is not instant cessation: another host cannot assume files or ports are free until containment cleanup is confirmed.";
        } else {
          el("sub-worker-status").textContent = "SURVIVES UNDER LEASE";
          el("sub-m-worker-title").textContent = "External Process (survives)";
          eff = "The BEAM dies, severing the caller and controller. subd_ind keeps the OS process alive within its lease and bounded retention ring.";
          tru = "A fresh BEAM presenting the saved launch record reclaims the original session ID and containment. Stale handles from the dead VM are refused.";
        }
      } else if (subState.fault === "disconnect") {
        el("sub-ctrl-line").classList.add("exhibit-wire-cut");
        el("sub-m-ctrl-wire").classList.add("exhibit-wire-cut");
        el("sub-ctrl-status").textContent = "CONTROL DETACHED";
        if (!ind) {
          el("sub-node-worker").classList.add("exhibit-node-dead");
          el("sub-m-node-worker").classList.add("exhibit-node-dead");
          el("sub-worker-status").textContent = "LEASE EXPIRING";
          eff = rem
            ? "Control mTLS drops. Even if a direct data socket was open, Direct grant expiry initiates worker teardown."
            : "Closing the local controller port initiates Direct guardian teardown of the workload.";
          tru = "Observing a local disconnect only proves your control link closed; wait for reconciliation or cleanup evidence before assuming the child exited.";
        } else {
          el("sub-worker-status").textContent = mode === "managed" ? "BUFFERING OUTPUT" : "APP WIRE STILL LIVE";
          eff = mode === "managed"
            ? "Control detaches while subd_ind retains unacknowledged stdout/stderr up to its ring cap."
            : "Control detaches, while the worker's separate direct application channel stays open across detach and takeover.";
          tru = "Tested in application_channel_test.exs: an Independent service keeps serving its direct channel while control detaches and a new controller takes over.";
        }
      } else if (subState.fault === "block_output") {
        el("sub-diag-line").classList.add("exhibit-wire-stalled");
        el("sub-worker-status").textContent = mode === "managed" ? "STDOUT BACKPRESSURED" : "STDERR RING FULL";
        eff = mode === "managed"
          ? "Consumer stops reading and fills the 1,024-byte output window. Managed data pauses on backpressure while the control lane stays open."
          : "The bounded hybrid diagnostic window fills up without stalling either the control lane or the separate direct application socket.";
        tru = "Demonstrated on Linux and Windows: against a full 1,024-byte window, native challenge/pong and cancellation remain responsive, and resuming delivered all 8 MiB.";
      } else if (subState.fault === "lose_reply") {
        el("sub-ctrl-line").classList.add("exhibit-wire-cut");
        el("sub-m-ctrl-wire").classList.add("exhibit-wire-cut");
        el("sub-worker-rect").setAttribute("stroke-dasharray", "5 4");
        el("sub-worker-status").textContent = "STATE UNCERTAIN (?)";
        el("sub-m-worker-title").textContent = "External Process (uncertain ?)";
        eff = ind
          ? "The controller saved its launch record, sent START, and lost the link before the receipt arrived. The process may already be running."
          : "START left the controller, then the link dropped before a receipt arrived. Target code may have run before teardown.";
        tru = "Blind retry is unsafe. Reconcile against the saved launch identity (continuing reconciliation while evidence remains incomplete) instead of launching a duplicate.";
      }

      if (el("sub-fault-effect")) el("sub-fault-effect").textContent = eff;
      if (el("sub-fault-truth")) el("sub-fault-truth").textContent = tru;

      var flows = subExplorer.querySelectorAll(".exhibit-svg-flow");
      for (var f = 0; f < flows.length; f++) {
        if (subState.touched && !reducedMotion() && subState.fault === "none") flows[f].classList.add("is-animated");
        else flows[f].classList.remove("is-animated");
      }
    };

    var subGroups = subExplorer.querySelectorAll("[data-sub-dim]");
    for (var g = 0; g < subGroups.length; g++) {
      subGroups[g].addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-val]");
        if (!btn) return;
        subState[this.getAttribute("data-sub-dim")] = btn.getAttribute("data-val");
        subState.touched = true;
        var sibs = this.querySelectorAll("button[data-val]");
        for (var s = 0; s < sibs.length; s++) sibs[s].setAttribute("aria-pressed", sibs[s] === btn ? "true" : "false");
        updateSub();
      });
    }

    if (subFaults) {
      subFaults.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-fault]");
        if (!btn || btn.disabled) return;
        subState.fault = btn.getAttribute("data-fault");
        subState.touched = true;
        var sibs = subFaults.querySelectorAll("button[data-fault]");
        for (var s = 0; s < sibs.length; s++) sibs[s].setAttribute("aria-pressed", sibs[s] === btn ? "true" : "false");
        updateSub();
      });
    }

    updateSub();
  }

  /* =========================================================================
     2. SNAKE POLYGLOT & OUTCOME EXPLORER (/projects/snake/)
     ========================================================================= */
  var snakeCmp = el("snake-compare");
  if (snakeCmp) {
    var snakeOut = el("snake-outcomes");
    var snk = { lang: "python", placement: "local", interaction: "hybrid", carrier: "ipc", outcome: "unknown" };

    var outcomeData = {
      rejected_local: {
        where: "Stopped at 01 Snakepit Admission before any frame entered the carrier (:busy, bad option shape, or :stale_handle).",
        knows: "%{status: :rejected}. No foreign code ran; existing scopes keep their lifetimes."
      },
      rejected_guest: {
        where: "Reached 03 Guest over the carrier, where the guest SDK returned trusted Refused before entering effectful library code.",
        knows: "%{status: :rejected}. Bytes crossed the carrier, yet the SDK proved zero effectful user code began."
      },
      completed: {
        where: "Ran through 03 Guest library code and returned a correlated PG3 terminal frame (value or foreign_error).",
        knows: "%{status: :completed}. Note: if a post-call finalizer failed, the copied result still returns while the endpoint is quarantined."
      },
      unknown: {
        where: "Uncertain across 02 Carrier / 03 Guest: delivery itself may have failed, or the link dropped after the foreign effect ran.",
        knows: "%{status: :unknown}. Automatic replay is withheld because repeating the call could duplicate a committed side effect."
      }
    };

    var updateSnake = function () {
      var rem = snk.placement === "remote";
      var stdioBtn = snakeCmp.querySelector("#snake-carrier-pills button[data-val='stdio']");
      var ipcBtn = snakeCmp.querySelector("#snake-carrier-pills button[data-val='ipc']");
      var mtlsBtn = snakeCmp.querySelector("#snake-carrier-pills button[data-val='mtls']");

      if (snk.interaction === "managed") {
        stdioBtn.disabled = false;
        ipcBtn.disabled = true;
        mtlsBtn.disabled = true;
        snk.carrier = "stdio";
      } else {
        stdioBtn.disabled = true;
        ipcBtn.disabled = rem;
        mtlsBtn.disabled = false;
        if (snk.carrier === "stdio" || (rem && snk.carrier === "ipc")) {
          snk.carrier = rem ? "mtls" : "ipc";
        }
      }
      var cBtns = snakeCmp.querySelectorAll("#snake-carrier-pills button[data-val]");
      for (var i = 0; i < cBtns.length; i++) {
        cBtns[i].setAttribute("aria-pressed", cBtns[i].getAttribute("data-val") === snk.carrier ? "true" : "false");
      }

      var py = snk.lang === "python";
      var interLabel = snk.interaction === "custody_only" ? "Custody-only" : snk.interaction.charAt(0).toUpperCase() + snk.interaction.slice(1);
      var carLabel = snk.carrier === "stdio" ? "Managed stdio" : snk.carrier === "ipc" ? "Local IPC" : "Direct mTLS 1.3";

      el("snake-combo-badge").textContent =
        (py ? "Python" : "Rust") + " \u00b7 " + (rem ? "Remote" : "Local") + " \u00b7 " + interLabel + " \u00b7 " + carLabel;

      var mod = py ? "PythonExamples" : "RustExamples";
      var htmlOut = py
        ? "\"<h1>Hello, <strong>Elixir</strong>!</h1>\""
        : "\"<h1>Hello, <strong>Elixir</strong>!</h1>\\n\"";
      el("snake-elixir-mod").textContent = mod;
      el("snake-elixir-code").textContent =
        "{:ok, html} =\n  " + mod + ".render(\n    ctx,\n    \"# Hello, **Elixir**!\"\n  )\n\n# html ==\n# " + htmlOut;
      el("snake-elixir-note").textContent = py
        ? "Python markdown omits a trailing newline. examples/render.ex checks this exact byte difference."
        : "pulldown-cmark appends a trailing \\n. examples/render.ex:532 asserts expected <> \"\\n\" for Rust.";

      el("snake-foreign-title").textContent = py ? "Python Target (markdown)" : "Rust Target (examples/rust/src/lib.rs)";
      el("snake-guest-badge").textContent = carLabel + " \u00b7 " + interLabel;
      el("snake-guest-code").textContent = py
        ? "# Bound via libraries.json:\n# \"rename\": {\"markdown.markdown\": \"render\"}\n\ndef markdown(text, **kwargs):\n    md = Markdown(**kwargs)\n    return md.convert(text)"
        : "use pulldown_cmark::{html, Parser};\n\npub fn render(md: &str) -> String {\n    let mut out = String::new();\n    html::push_html(&mut out, Parser::new(md));\n    out\n}";
      el("snake-guest-note").textContent =
        snk.interaction === "managed"
          ? "PG3 frames share Sub's managed stdio pipes" + (rem ? " across SubAgent." : " over a local port.")
          : snk.interaction === "custody_only"
          ? "Direct " + carLabel + " carries PG3 frames; Sub runs zero stream threads and owns OS teardown only."
          : "Direct " + carLabel + " carries PG3 frames while Snakepit's Sub adapter captures and drains stderr.";

      if (snakeOut) {
        el("snake-svg-src-tag").textContent = py ? "PYTHON PACKAGE" : "RUST CRATE";
        el("snake-svg-src-title").textContent = py ? "markdown" : "pulldown-cmark";
        el("snake-svg-gen-title").textContent = mod;
        el("snake-svg-rt-label").textContent = "RUN TIME \u00b7 " + (rem ? "REMOTE AGENT HOST" : "LOCAL HOST");
        el("snake-m-rt-label").textContent = "RUN TIME \u00b7 " + (rem ? "REMOTE HOST" : "LOCAL HOST");
        el("snake-m-build-title").textContent = mod + (py ? " (markdown)" : " (pulldown-cmark)");

        el("snake-svg-carrier-title").textContent = carLabel;
        el("snake-m-carrier-tag").textContent = "02 \u00b7 " + carLabel.toUpperCase() + " (PG3)";
        if (snk.carrier === "stdio") {
          el("snake-svg-carrier-desc").textContent = "Sub-managed";
          el("snake-svg-carrier-desc2").textContent = "standard pipes (PG3).";
          el("snake-m-carrier-desc").textContent = "PG3 frames over Sub-managed stdio.";
        } else if (snk.carrier === "ipc") {
          el("snake-svg-carrier-desc").textContent = "Unix domain socket or";
          el("snake-svg-carrier-desc2").textContent = "Named Pipe (PG3).";
          el("snake-m-carrier-desc").textContent = "Unix domain socket or Windows Named Pipe.";
        } else {
          el("snake-svg-carrier-desc").textContent = "Mutual TLS 1.3";
          el("snake-svg-carrier-desc2").textContent = "(tickets disabled).";
          el("snake-m-carrier-desc").textContent = "Direct mutual TLS 1.3 (tickets disabled).";
        }

        el("snake-svg-guest-title").textContent = py ? "CPython Guest" : "Rust Binary";
        el("snake-m-guest-tag").textContent = "03 \u00b7 " + (py ? "CPYTHON GUEST" : "RUST GUEST") + " + SUB";
        el("snake-svg-sub-title").textContent = "SUB CUSTODY UNDERNEATH (" + interLabel.toUpperCase() + ")";
        el("snake-svg-sub-desc").textContent =
          snk.interaction === "custody_only"
            ? "Owns " + (rem ? "remote " : "local ") + "process group / Job with zero stream threads (or omit Sub for external mTLS)."
            : snk.interaction === "managed"
            ? "Owns " + (rem ? "remote " : "local ") + "process group / Job and carries bounded stdio frames."
            : "Owns " + (rem ? "remote " : "local ") + "process group / Job and drains stderr alongside direct RPC.";

        var o = outcomeData[snk.outcome];
        el("snake-out-where").textContent = o.where;
        el("snake-out-knows").textContent = o.knows;

        var bCarrier = el("snake-box-carrier"), bGuest = el("snake-box-guest");
        var mCarrier = el("snake-m-carrier"), mGuest = el("snake-m-guest");
        var w1 = el("snake-wire-1"), w2 = el("snake-wire-2");
        bCarrier.classList.remove("exhibit-node-dead");
        bGuest.classList.remove("exhibit-node-dead");
        mCarrier.classList.remove("exhibit-node-dead");
        mGuest.classList.remove("exhibit-node-dead");
        w1.classList.remove("exhibit-wire-cut");
        w2.classList.remove("exhibit-wire-cut");

        el("snake-admit-foot").textContent = "";
        el("snake-carrier-foot").textContent = "";
        el("snake-guest-foot").textContent = "";
        el("snake-m-admit-foot").textContent = "";
        el("snake-m-carrier-foot").textContent = "";
        el("snake-m-guest-foot").textContent = "";

        if (snk.outcome === "rejected_local") {
          bCarrier.classList.add("exhibit-node-dead");
          bGuest.classList.add("exhibit-node-dead");
          mCarrier.classList.add("exhibit-node-dead");
          mGuest.classList.add("exhibit-node-dead");
          w1.classList.add("exhibit-wire-cut");
          w2.classList.add("exhibit-wire-cut");
          el("snake-admit-foot").textContent = "STOPS HERE (:rejected)";
          el("snake-m-admit-foot").textContent = "STOPS HERE -> :rejected";
        } else if (snk.outcome === "rejected_guest") {
          el("snake-guest-foot").textContent = "SDK Refused (:rejected)";
          el("snake-m-guest-foot").textContent = "SDK Refused before effect -> :rejected";
        } else if (snk.outcome === "completed") {
          el("snake-guest-foot").textContent = "Terminal reply (:completed)";
          el("snake-m-guest-foot").textContent = "Terminal reply -> :completed";
        } else {
          w2.classList.add("exhibit-wire-cut");
          el("snake-carrier-foot").textContent = "CERTAINTY ENDS (?)";
          el("snake-guest-foot").textContent = "Effect may have run";
          el("snake-m-carrier-foot").textContent = "Link lost -> :unknown (no replay)";
        }
      }
    };

    var snkGroups = snakeCmp.querySelectorAll("[data-snake-dim]");
    for (var sg = 0; sg < snkGroups.length; sg++) {
      snkGroups[sg].addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-val]");
        if (!btn || btn.disabled) return;
        snk[this.getAttribute("data-snake-dim")] = btn.getAttribute("data-val");
        var sibs = this.querySelectorAll("button[data-val]");
        for (var s = 0; s < sibs.length; s++) sibs[s].setAttribute("aria-pressed", sibs[s] === btn ? "true" : "false");
        updateSnake();
      });
    }

    var outPills = el("snake-outcome-pills");
    if (outPills) {
      outPills.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-out]");
        if (!btn) return;
        snk.outcome = btn.getAttribute("data-out");
        var sibs = outPills.querySelectorAll("button[data-out]");
        for (var s = 0; s < sibs.length; s++) sibs[s].setAttribute("aria-pressed", sibs[s] === btn ? "true" : "false");
        updateSnake();
      });
    }

    updateSnake();
  }
})();
