(function(){
  function init(){
    var steps = {
      1: {
        num: "01",
        title: "Design",
        lead: "We start with your product, process constraints, throughput targets and safety requirements — then engineer a system that fits your floor, not a catalog cell.",
        items: [
          "Process study, cycle-time analysis and layout around your actual product family",
          "Mechanical, electrical and controls concept with risk assessment from day one",
          "Simulation and reach studies so the design is proven before steel is cut",
          "Clear scope, milestones and acceptance criteria you can hold us to",
          "Optional proof of concept first: a paid feasibility study, credited toward the project, tests the approach before you commit"
        ],
        outcome: "A design you own in the room — with risks surfaced early and a build plan both teams trust."
      },
      2: {
        num: "02",
        title: "Build",
        lead: "Mechanical, electrical, controls and software come together under one roof. One team owns the interfaces so nothing falls between vendors.",
        items: [
          "Fabrication, assembly and panel build with documented standards",
          "Robot programming, PLC logic, HMI and safety circuits developed as one system",
          "3D vision, conveyors and peripherals integrated during build — not as afterthoughts",
          "Internal quality gates at every stage so FAT is a confirmation, not a discovery"
        ],
        outcome: "A complete cell on our floor — wired, programmed and ready to prove performance before it ever ships."
      },
      3: {
        num: "03",
        title: "Review",
        lead: "We stop and look hard before the next phase. Design reviews and build checkpoints catch the details that become expensive later.",
        items: [
          "Formal design reviews with your operations, maintenance and quality stakeholders",
          "Interface and safety reviews so site constraints are resolved on paper first",
          "Change control when product or process requirements shift mid-project",
          "Open punch lists — nothing critical is left “to figure out later”"
        ],
        outcome: "Fewer surprises at FAT and on your floor. Issues are closed while they are still cheap to fix."
      },
      4: {
        num: "04",
        title: "FAT — Factory Acceptance Test",
        lead: "You see the complete system run on our floor with production-intent parts, cycle times and safety functions before anything leaves the building.",
        items: [
          "Full-system runoff against agreed cycle time, quality and safety criteria",
          "Your team invited to witness, challenge and sign off",
          "Defects and adjustments handled here — not on your production calendar",
          "Ship only after acceptance criteria are met or explicitly deferred in writing"
        ],
        outcome: "Confidence before the truck leaves. What you accepted is what arrives."
      },
      5: {
        num: "05",
        title: "Deploy / Install",
        lead: "Integration, installation, training and handover are treated as engineering work, not a handoff. Your team is ready before we step back.",
        items: [
          "Coordinated install with clear shutdown windows and recovery plans",
          "Operator, maintenance and controls training on your floor",
          "Documentation, spare recommendations and recovery procedures delivered",
          "Support presence through first production runs until the system stabilizes"
        ],
        outcome: "Your people can run, recover and maintain the cell — with IME still in the loop."
      },
      6: {
        num: "06",
        title: "SAT — Site Acceptance Test",
        lead: "Performance is proven in your environment: your utilities, your product variation, your operators and your upstream/downstream constraints.",
        items: [
          "Install verification, utility connections and safety validation on site",
          "Production-rate runs with your real product mix and changeovers",
          "Operator and maintenance walkthroughs against the actual cell",
          "Sign-off against the same criteria used at FAT, adjusted for site conditions"
        ],
        outcome: "A system accepted under real conditions — ready for production ownership."
      },
      7: {
        num: "07",
        title: "Production",
        lead: "Ramp-up is where systems either deliver or disappoint. We stay engaged through tuning, bottlenecks and the first real production weeks.",
        items: [
          "Cycle-time and quality tuning against live production data",
          "Support for product variants, changeovers and process drift",
          "Remote and on-site response when something does not behave as expected",
          "Stabilization plan so ownership transfers with confidence, not hope"
        ],
        outcome: "A system performing at the rate and quality you bought — not a cell that “almost” works."
      },
      8: {
        num: "∞",
        title: "And Beyond",
        lead: "Automation is not a one-time project. As volumes change, products evolve and lines expand, we stay the partner who already knows the system.",
        items: [
          "Ongoing support, spare parts and process improvements",
          "Capacity upgrades, new SKUs and additional cells that reuse what works",
          "Controls and software updates as standards and connectivity needs change",
          "A relationship built on systems that already run in your plant"
        ],
        outcome: "A long-term partner who shows up after the invoice — when production still needs us."
      }
    };

    var root = document.getElementById("project-journey");
    if(!root){ return; }
    var tabs = root.querySelectorAll(".journey-step");
    var panel = document.getElementById("jpanel");
    var inner = document.getElementById("jpanel-inner");
    var closeBtn = root.querySelector(".journey-detail-close");
    var track = root.querySelector(".journey-track");
    var trackWrap = root.querySelector(".journey-track-wrap");
    var mobileJourney = window.matchMedia("(max-width: 760px)");
    var active = null;
    var activeButton = null;

    function placePanel(button){
      if(!panel || !trackWrap) return;
      if(mobileJourney.matches && button){
        button.insertAdjacentElement("afterend", panel);
      }else{
        trackWrap.insertAdjacentElement("afterend", panel);
      }
    }

    function render(step){
      var d = steps[step];
      if(!d) return;
      var html = '<div class="journey-detail-kicker"><b>'+d.num+'</b> Phase</div>';
      html += '<h3>'+d.title+'</h3>';
      html += '<p class="journey-detail-lead">'+d.lead+'</p>';
      var who = {1:"Designed by the team that will build it, with the shop floor and the install in mind.",2:"Built on our floor by the team that drew it.",3:"Reviews run by the team that owns the design and the build.",4:"FAT run by the team that designed and built the system.",5:"Installed with the team that designed and built it.",6:"The same team carries the system into your plant and validates it on site.",7:"The same team stays through the production transition.",8:"The team that knows your system because they built it."};
      if(who[step]) html += '<p class="journey-detail-who"><b>Same team</b> '+who[step]+'</p>';
      html += '<div class="journey-detail-grid">';
      html += '<ul class="journey-detail-list">';
      d.items.forEach(function(t){ html += '<li>'+t+'</li>'; });
      html += '</ul>';
      html += '<div class="journey-detail-outcome"><strong>What you get</strong><p>'+d.outcome+'</p></div>';
      html += '</div>';
      
      inner.innerHTML = html;
    }

    function open(step, btn){
      tabs.forEach(function(t){ t.setAttribute("aria-selected","false"); });
      btn.setAttribute("aria-selected","true");
      active = step;
      activeButton = btn;
      render(step);
      placePanel(btn);
      panel.hidden = false;
      try{
        var rect = panel.getBoundingClientRect();
        if(rect.bottom > window.innerHeight - 40){
          panel.scrollIntoView({behavior:"smooth", block:"nearest"});
        }
      }catch(e){}
    }

    function close(){
      tabs.forEach(function(t){ t.setAttribute("aria-selected","false"); });
      active = null;
      activeButton = null;
      panel.hidden = true;
      inner.innerHTML = "";
      placePanel(null);
    }

    if(mobileJourney.addEventListener){
      mobileJourney.addEventListener("change", function(){
        if(active && activeButton) placePanel(activeButton);
      });
    }else if(mobileJourney.addListener){
      mobileJourney.addListener(function(){
        if(active && activeButton) placePanel(activeButton);
      });
    }

    tabs.forEach(function(btn){
      btn.addEventListener("click", function(e){
        e.preventDefault();
        var step = btn.getAttribute("data-step");
        if(active === step){ close(); return; }
        open(step, btn);
      });
    });
    if(closeBtn) closeBtn.addEventListener("click", function(e){ e.preventDefault(); close(); });
  }
  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
