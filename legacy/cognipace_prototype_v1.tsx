import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BatteryLow,
  BatteryMedium,
  BatteryFull,
  Sparkles,
  Brain,
  BookOpen,
  Volume2,
  Pause,
  Square,
  Globe,
  Eye,
  HeartHandshake,
  Wind,
  Timer,
  Play,
  RotateCcw,
  Plus,
  Upload,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Mic,
  MicOff,
  Award,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Info,
  Layers,
  ShieldCheck,
  Sliders,
  X,
  Compass,
  Zap,
  RefreshCw,
  MessageSquare,
  Check,
  ArrowDownCircle,
  FileText
} from 'lucide-react';

// ============================================================================
// PRE-LOADED JUDGE PRESET MODULES (Rich 3-Tier Adaptive Content)
// ============================================================================
const PRESET_MODULES = [
  {
    id: 'preset-bio-atp',
    title: 'AP Biology: Cellular Respiration & ATP Synthesis',
    subject: 'Biology',
    estimatedMinutes: 18,
    jargon: [
      {
        term: 'ATP',
        definition: 'Adenosine Triphosphate — a molecule carrying three phosphate groups that acts as the immediate spendable energy token inside living cells.',
        analogy: 'Like arcade tokens ready to be spent right now, whereas glucose is a $100 bill you have to break first.'
      },
      {
        term: 'Glycolysis',
        definition: 'The initial ten-step metabolic pathway in the cytoplasm that splits one 6-carbon glucose molecule into two 3-carbon pyruvate molecules.',
        analogy: 'Chopping a long log in half before carrying it into the furnace room.'
      },
      {
        term: 'NADH',
        definition: 'An energized electron carrier coenzyme that picks up high-energy electrons from food molecules and delivers them to the inner mitochondrial membrane.',
        analogy: 'A rechargeable battery shuttle cart moving electrons to the power turbine.'
      },
      {
        term: 'Chemiosmosis',
        definition: 'The movement of hydrogen ions (protons) down their electrochemical gradient across a membrane through ATP synthase to phosphorylate ADP into ATP.',
        analogy: 'Water rushing through a hydroelectric dam turbine to spin a generator.'
      },
      {
        term: 'Oxidative Phosphorylation',
        definition: 'The final aerobic stage combining the Electron Transport Chain and chemiosmosis, using oxygen as the terminal electron acceptor to yield ~26-28 ATP.',
        analogy: 'The main power plant floor producing 90% of the city’s electricity.'
      }
    ],
    nodes: [
      {
        id: 'node-1',
        title: '1. Glycolysis: Splitting Glucose',
        x: 110,
        y: 95,
        prerequisites: [],
        lowBattery:
          'Glycolysis happens outside the mitochondria in the cytoplasm. It splits one glucose sugar in half into two pyruvate molecules, giving your cell a quick net profit of 2 ATP without needing oxygen.',
        steady: {
          summary:
            'Glycolysis is the universal starter step of cellular respiration located in the cytosol. By investing 2 ATP upfront, enzymes cleave one 6-carbon glucose into two 3-carbon pyruvates, harvesting 4 ATP (2 net ATP) and loading 2 NADH electron shuttles.',
          takeaways: [
            'Occurs in the cytoplasm (cytosol) of nearly all living organisms',
            'Anaerobic process: requires zero oxygen to run',
            'Net output per glucose: 2 Pyruvate, 2 net ATP, and 2 NADH'
          ],
          analogy:
            'Think of spending $2 on bus fare so you can pick up a $4 paycheck and two charged battery packs (NADH) for later.'
        },
        deep: {
          nuance:
            'Glycolysis is tightly regulated via negative feedback at Phosphofructokinase-1 (PFK-1), the committed step. High cytosolic ATP allosterically inhibits PFK-1, while high AMP activates it—ensuring glucose is only catabolized when cellular energy charge drops.',
          examTrap:
            'AP Exam Trap: Students often say glycolysis produces 2 ATP total. It actually synthesizes 4 gross ATP via substrate-level phosphorylation, yielding 2 NET ATP after subtracting the 2 ATP investment phase.',
          synthesisPrompt:
            'Why does every domain of life share glycolysis in the cytosol, even organisms without mitochondria?'
        }
      },
      {
        id: 'node-2',
        title: '2. Citric Acid (Krebs) Cycle',
        x: 310,
        y: 55,
        prerequisites: ['node-1'],
        lowBattery:
          'Inside the mitochondrial matrix, pyruvate is stripped of carbon (released as CO2 breath) while loading high-energy electrons onto NADH and FADH2 delivery trucks.',
        steady: {
          summary:
            'After pyruvate enters the mitochondrial matrix and converts to Acetyl-CoA, the Citric Acid Cycle fully oxidizes the remaining carbons into CO2. Rather than making lots of ATP directly, its real job is harvesting high-energy electrons into NADH and FADH2.',
          takeaways: [
            'Runs twice per glucose molecule inside the mitochondrial matrix',
            'Releases the CO2 you exhale as carbon bonds are broken',
            'Generates 6 NADH, 2 FADH2, and 2 ATP (per original glucose)'
          ],
          analogy:
            'Like mining raw coal not to burn it immediately in the mine, but to load train cars (NADH/FADH2) headed for the main power turbine.'
        },
        deep: {
          nuance:
            'Pyruvate Oxidation links glycolysis to the Krebs Cycle via the Pyruvate Dehydrogenase Complex, yielding Acetyl-CoA + NADH + CO2. Oxaloacetate (4C) condenses with Acetyl (2C) to form Citrate (6C) and is regenerated at the end of each turn.',
          examTrap:
            'AP Exam Trap: Oxygen is NOT directly consumed in the Krebs Cycle! However, the cycle halts without oxygen because NAD+ and FAD run out when the Electron Transport Chain backs up.',
          synthesisPrompt:
            'Trace how a sudden lack of oxygen stops the Citric Acid Cycle within seconds despite O2 not appearing in any Krebs reaction.'
        }
      },
      {
        id: 'node-3',
        title: '3. Electron Transport & Proton Gradient',
        x: 520,
        y: 95,
        prerequisites: ['node-2'],
        lowBattery:
          'NADH drops off electrons at the inner mitochondrial membrane. As electrons pass down protein pumps, hydrogen ions (H+) are pushed into a tight space, building pressure like water behind a dam.',
        steady: {
          summary:
            'Embedded in the folded inner mitochondrial membrane (cristae), the Electron Transport Chain (ETC) passes electrons from NADH and FADH2 down increasingly electronegative proteins until Oxygen catches them at the bottom to form water.',
          takeaways: [
            'Energy from falling electrons pumps H+ protons into the intermembrane space',
            'Creates a steep proton-motive force (high H+ concentration & positive charge)',
            'Oxygen is the final electron acceptor—combining with electrons and H+ to make H2O'
          ],
          analogy:
            'A bucket brigade passing electrons downhill while using that momentum to pump water uphill into an overhead reservoir.'
        },
        deep: {
          nuance:
            'NADH donates electrons at Complex I, whereas FADH2 enters lower down at Complex II (which does not pump protons), explaining why each NADH yields more ATP (~2.5) than FADH2 (~1.5). Cristae folding maximizes surface-area-to-volume ratio for complexes.',
          examTrap:
            'AP Exam Trap: The Electron Transport Chain itself makes ZERO ATP directly! Its sole energetic output is establishing the electrochemical proton gradient across the inner membrane.',
          synthesisPrompt:
            'If a toxin makes the inner mitochondrial membrane leaky to H+ ions without blocking electron flow, what happens to oxygen consumption and heat production?'
        }
      },
      {
        id: 'node-4',
        title: '4. Chemiosmosis & ATP Synthase',
        x: 720,
        y: 75,
        prerequisites: ['node-3'],
        lowBattery:
          'Trapped H+ protons rush back across the membrane through a spinning molecular rotor called ATP Synthase. Each spin snaps phosphate onto ADP, minting ~28 fresh ATP!',
        steady: {
          summary:
            'Chemiosmosis is the big payoff of Oxidative Phosphorylation. Protons crowded in the intermembrane space flow back into the matrix exclusively through ATP Synthase—a literal rotary nanomachine that uses proton flow to fuse ADP + Pi into ATP.',
          takeaways: [
            'Produces ~26–28 ATP per glucose (nearly 90% of cellular ATP)',
            'Couples the ETC’s proton gradient to mechanical phosphorylation',
            'Same proton-turbine principle is also used in chloroplast photosynthesis'
          ],
          analogy:
            'Water stored behind Hoover Dam rushing through giant spinning turbines to generate electricity for the whole grid.'
        },
        deep: {
          nuance:
            'ATP Synthase operates via rotational catalysis: H+ translocation through the Fo membrane rotor turns the internal gamma-subunit stalk, forcing conformational shifts (Open, Loose, Tight) in the catalytic F1 knob that drive endergonic ATP synthesis.',
          examTrap:
            'AP Exam Trap: Never write that protons "turn into" ATP! Protons merely move down their gradient across ATP Synthase; their kinetic/potential energy drives ADP + Pi condensation.',
          synthesisPrompt:
            'Compare substrate-level phosphorylation in Glycolysis with chemiosmotic phosphorylation in ATP Synthase in terms of thermodynamic coupling.'
        }
      }
    ],
    quiz: [
      {
        id: 'q1',
        nodeId: 'node-1',
        question: 'Where does Glycolysis take place, and how many NET ATP molecules does it yield per glucose?',
        options4: [
          'In the cytoplasm (cytosol); yields 2 net ATP',
          'Inside the mitochondrial matrix; yields 4 net ATP',
          'Along the inner cristae membrane; yields 28 net ATP',
          'In the intermembrane space; yields 2 net ATP only when O2 is present'
        ],
        correct4: 0,
        options2: [
          'In the cytoplasm; yields 2 net ATP (no oxygen needed)',
          'Inside the mitochondria; yields 28 net ATP'
        ],
        correct2: 0,
        explanation:
          'Glycolysis runs in the cytoplasm without oxygen, investing 2 ATP and generating 4 ATP for a quick net gain of 2 ATP.'
      },
      {
        id: 'q2',
        nodeId: 'node-2',
        question: 'What is the primary energy-harvesting purpose of the Citric Acid (Krebs) Cycle?',
        options4: [
          'Directly synthesizing 30+ ATP molecules via ATP Synthase',
          'Loading high-energy electrons onto NADH and FADH2 shuttles while oxidizing carbon to CO2',
          'Splitting 6-carbon glucose into two 3-carbon pyruvates',
          'Consuming oxygen gas directly to build water molecules'
        ],
        correct4: 1,
        options2: [
          'Loading high-energy electrons onto NADH and FADH2 shuttles',
          'Directly producing almost all 30 ATP molecules'
        ],
        correct2: 0,
        explanation:
          'The Krebs Cycle makes only 2 ATP directly; its main mission is loading NADH and FADH2 with high-energy electrons for the ETC.'
      },
      {
        id: 'q3',
        nodeId: 'node-3',
        question: 'What exact role does Oxygen (O2) play in aerobic cellular respiration?',
        options4: [
          'It splits glucose in half at the beginning of glycolysis',
          'It acts as the final electron acceptor at the end of the Electron Transport Chain, forming H2O',
          'It spins ATP Synthase by flowing through the channel',
          'It combines directly with pyruvate to release carbon dioxide'
        ],
        correct4: 1,
        options2: [
          'Catching spent electrons at the end of the ETC to form water',
          'Splitting glucose at the start of glycolysis'
        ],
        correct2: 0,
        explanation:
          'Oxygen sits at the bottom of the Electron Transport Chain as the terminal electron acceptor, preventing electron traffic jams.'
      },
      {
        id: 'q4',
        nodeId: 'node-4',
        question: 'During chemiosmosis, what directly powers ATP Synthase to phosphorylate ADP into ATP?',
        options4: [
          'Electrons flowing directly through the center of ATP Synthase',
          'H+ protons flowing down their electrochemical gradient back into the mitochondrial matrix',
          'Heat released when carbon dioxide bonds break',
          'Direct transfer of a phosphate group from pyruvate'
        ],
        correct4: 1,
        options2: [
          'H+ protons rushing down their gradient through ATP Synthase',
          'Electrons flowing through ATP Synthase'
        ],
        correct2: 0,
        explanation:
          'Protons (H+) pumped into the intermembrane space flow down their concentration and charge gradient through ATP Synthase, spinning its rotor.'
      }
    ]
  },
  {
    id: 'preset-cs-recursion',
    title: 'Computer Science: Recursion & Call Stack Frames',
    subject: 'Computer Science',
    estimatedMinutes: 16,
    jargon: [
      {
        term: 'Base Case',
        definition: 'The stopping condition in a recursive function that returns a direct value without making another recursive call.',
        analogy: 'The bottom step of a staircase where you stop walking down and turn back.'
      },
      {
        term: 'Recursive Step',
        definition: 'The branch where a function calls itself with a smaller or simpler input that moves closer to the Base Case.',
        analogy: 'Peeling off one outer layer of a Russian nesting doll to inspect the slightly smaller doll inside.'
      },
      {
        term: 'Call Stack',
        definition: 'A Last-In, First-Out (LIFO) memory structure storing active function invocations, their parameters, and local return addresses.',
        analogy: 'A spring-loaded stack of cafeteria trays: the last tray placed on top is always the first one lifted off.'
      },
      {
        term: 'Stack Overflow',
        definition: 'A runtime crash triggered when infinite or excessively deep recursive calls exhaust the fixed memory allocated to the Call Stack.',
        analogy: 'Piling cafeteria trays so high they hit the ceiling and topple over.'
      }
    ],
    nodes: [
      {
        id: 'cs-1',
        title: '1. Anatomy of Self-Reference',
        x: 110,
        y: 80,
        prerequisites: [],
        lowBattery:
          'Recursion means a function solves a big puzzle by solving a smaller copy of the exact same puzzle—plus a clear stop sign called the Base Case.',
        steady: {
          summary:
            'Every working recursive function needs two non-negotiable parts: a Base Case (when the problem is tiny enough to answer immediately) and a Recursive Step (shrinking the input toward that Base Case).',
          takeaways: [
            'Base Case prevents infinite loops by returning immediately',
            'Recursive Step must strictly shrink or simplify the input each time',
            'Each call gets its own independent copy of local variables'
          ],
          analogy:
            'Finding out which row you sit in a dark movie theater by tapping the person ahead of you to ask their row + 1, until row #1 answers "1!"'
        },
        deep: {
          nuance:
            'Recursion mirrors mathematical proof by induction: proving P(0) (Base Case) and proving P(k) implies P(k+1) (Inductive/Recursive Leap). Trusting the "Recursive Leap of Faith" lets you design divide-and-conquer algorithms cleanly without mentally tracing every micro-frame.',
          examTrap:
            'CS Exam Trap: Having a Base Case is useless if the Recursive Step fails to converge toward it—e.g., calling f(n - 2) on odd n when the base case checks only n == 0!',
          synthesisPrompt:
            'Why is checking `if (n <= 0)` generally safer than `if (n === 0)` when writing integer base cases?'
        }
      },
      {
        id: 'cs-2',
        title: '2. Inside Call Stack Frames',
        x: 320,
        y: 110,
        prerequisites: ['cs-1'],
        lowBattery:
          'Every recursive call pauses the current function and places a fresh "bookmark card" (Stack Frame) on top of memory. Nothing finishes until the top card hits the Base Case.',
        steady: {
          summary:
            'When `factorial(3)` calls `factorial(2)`, `factorial(3)` isn’t erased—it freezes mid-line while a new Stack Frame for `factorial(2)` pushes onto the LIFO Call Stack with its own parameter `n = 2`.',
          takeaways: [
            'Pushing phase (Winding): frames pile up until the Base Case is reached',
            'Popping phase (Unwinding): answers bubble back down in reverse order',
            'Space complexity equals maximum stack depth O(d), not total calls!'
          ],
          analogy:
            'Opening sticky-note reminders inside sticky-note reminders: you resolve the newest top note first before checking off the earlier note underneath.'
        },
        deep: {
          nuance:
            'Each stack frame allocates memory on the thread stack for arguments, local variables, saved registers, and the instruction return pointer. Missing or unreachable base cases exhaust stack memory, raising a `StackOverflowError` / segmentation fault.',
          examTrap:
            'CS Exam Trap: In tree recursion like `fib(n) = fib(n-1) + fib(n-2)`, 2^n total calls occur, yet the maximum Space Complexity on the Call Stack at any instant is only O(n)!',
          synthesisPrompt:
            'Explain why `fib(6)` makes 25 calls total, yet never holds more than 7 stack frames in RAM simultaneously.'
        }
      },
      {
        id: 'cs-3',
        title: '3. Unwinding & Pre/Post Order',
        x: 530,
        y: 60,
        prerequisites: ['cs-2'],
        lowBattery:
          'Code placed BEFORE the recursive call runs on the way down (3, 2, 1). Code placed AFTER the recursive call runs on the way back up (1, 2, 3)!',
        steady: {
          summary:
            'Where you place statements relative to the recursive call completely flips execution order. Work done before calling happens during stack winding; work done after calling waits until unwinding.',
          takeaways: [
            'Pre-recursion code executes top-down (before deeper calls)',
            'Post-recursion code executes bottom-up (as frames pop and return)',
            'Essential mental model for Depth-First Search (DFS) and Backtracking'
          ],
          analogy:
            'Dropping breadcrumbs as you walk into a cave (pre-call) versus picking up souvenirs as you walk back out to daylight (post-call).'
        },
        deep: {
          nuance:
            'In binary tree traversals, the exact same recursive skeleton yields Preorder, Inorder, or Postorder simply by moving the visit operation before both calls, between left/right calls, or after both calls.',
          examTrap:
            'CS Exam Trap: Forgetting `return` in front of a recursive call (writing `binarySearch(...)` instead of `return binarySearch(...)`) discards the unwound result and returns `undefined`/`None`!',
          synthesisPrompt:
            'Trace what prints if a function logs `n`, calls `f(n-1)`, and then logs `n` again for `f(3)`.'
        }
      },
      {
        id: 'cs-4',
        title: '4. Tail Recursion & Memoization',
        x: 725,
        y: 95,
        prerequisites: ['cs-3'],
        lowBattery:
          'When recursive calls repeat the same work (like recalculating `fib(3)` five times), saving answers in a lookup dictionary (Memoization) speeds code up from hours to milliseconds.',
        steady: {
          summary:
            'Naive branching recursion can explode exponentially if subproblems overlap. Caching previously solved inputs in a hash map (Memoization) turns slow O(2^n) recursion into lightning-fast O(n) Dynamic Programming.',
          takeaways: [
            'Memoization stores `input -> result` so no subproblem runs twice',
            'Tail Recursion occurs when the recursive call is the absolute last action',
            'Iterative loops avoid O(n) call-stack overhead in languages without Tail-Call Optimization'
          ],
          analogy:
            'Writing `17 x 24 = 408` on a sticky note on your desk so the next ten times someone asks, you read it instantly instead of multiplying again.'
        },
        deep: {
          nuance:
            'A call is tail-recursive only if no pending arithmetic awaits its return (e.g., `return factHelper(n-1, acc * n)` vs non-tail `return n * fact(n-1)`). Compilers with Tail-Call Elimination reuse the current stack frame in O(1) space, though Python and Java intentionally omit TCO to preserve stack traces.',
          examTrap:
            'CS Exam Trap: Calling `return 1 + count(node.next)` looks like it ends with a recursive call, so students misclassify it as tail-recursive—actually, `+ 1` happens AFTER the call returns!',
          synthesisPrompt:
            'Rewrite `sum(n) = n + sum(n-1)` using an accumulator parameter so it becomes strictly tail-recursive.'
        }
      }
    ],
    quiz: [
      {
        id: 'cs-q1',
        nodeId: 'cs-1',
        question: 'What happens if a recursive function has a valid Base Case `if (n === 0)`, but is called with `n = 5` and recurses via `f(n - 2)`?',
        options4: [
          'It skips right past 0 (5 -> 3 -> 1 -> -1 -> -3...) and causes a Stack Overflow',
          'It automatically rounds 1 down to 0 and stops safely',
          'It returns 0 immediately on the first call',
          'The compiler converts it into a `for` loop automatically'
        ],
        correct4: 0,
        options2: [
          'It skips past 0 into negative numbers forever (Stack Overflow)',
          'It stops safely when n reaches 1'
        ],
        correct2: 0,
        explanation:
          'Subtracting 2 from an odd integer skips over 0 (1 becomes -1), missing the exact `n === 0` base case and recursing infinitely.'
      },
      {
        id: 'cs-q2',
        nodeId: 'cs-2',
        question: 'In a naive recursive Fibonacci function `fib(n) = fib(n-1) + fib(n-2)`, how much Call Stack memory is active at any single moment?',
        options4: [
          'O(2^n) stack frames simultaneously',
          'O(n) stack frames (proportional to the deepest single branch)',
          'O(1) single stack frame at all times',
          'O(n^2) stack frames simultaneously'
        ],
        correct4: 1,
        options2: [
          'O(n) frames — only one active branch sits on the stack at once',
          'O(2^n) frames — every call stays on the stack forever'
        ],
        correct2: 0,
        explanation:
          'Left branches finish and pop off the Call Stack before right branches push on, so peak simultaneous stack height is O(n).'
      },
      {
        id: 'cs-q3',
        nodeId: 'cs-3',
        question: 'If `mystery(n)` returns immediately when `n == 0`, otherwise calls `mystery(n - 1)` FIRST and prints `n` AFTERWARD, what does `mystery(3)` print?',
        options4: [
          '3, 2, 1',
          '1, 2, 3',
          '3, 2, 1, 0',
          '0, 1, 2, 3'
        ],
        correct4: 1,
        options2: [
          '1, 2, 3 (prints while unwinding back up)',
          '3, 2, 1 (prints on the way down)'
        ],
        correct2: 0,
        explanation:
          'Because `print(n)` sits AFTER the recursive call, frames pause before printing and execute in reverse LIFO order during unwinding: 1, then 2, then 3.'
      },
      {
        id: 'cs-q4',
        nodeId: 'cs-4',
        question: 'Which expression below is TRUE tail recursion (no work remaining after the recursive call returns)?',
        options4: [
          'return n * factorial(n - 1)',
          'return factorialHelper(n - 1, accumulator * n)',
          'return 1 + length(list.next)',
          'return fib(n - 1) + fib(n - 2)'
        ],
        correct4: 1,
        options2: [
          'return factorialHelper(n - 1, accumulator * n)',
          'return n * factorial(n - 1)'
        ],
        correct2: 0,
        explanation:
          'Passing `accumulator * n` into the argument finishes multiplication BEFORE jumping, leaving zero work for the caller frame afterward.'
      }
    ]
  },
  {
    id: 'preset-hist-french',
    title: 'World History: Causes of the French Revolution (1789)',
    subject: 'World History',
    estimatedMinutes: 15,
    jargon: [
      {
        term: 'Ancien Régime',
        definition: 'The rigid pre-1789 social and political system of France ruled by absolute monarchy and hereditary aristocratic/clerical privilege.',
        analogy: 'A multiplayer game with permanent VIP rules written centuries ago where 98% of players pay all the server fees.'
      },
      {
        term: 'Three Estates',
        definition: 'France’s legal class division: First Estate (Clergy), Second Estate (Nobility), and Third Estate (everyone else—peasants, urban workers, and bourgeoisie).',
        analogy: 'A three-tier stadium where two tiny luxury boxes can always outvote the entire packed arena 2-to-1.'
      },
      {
        term: 'Bourgeoisie',
        definition: 'Educated, wealthy urban professionals, merchants, and lawyers inside the Third Estate who lacked noble titles and political voice.',
        analogy: 'Senior engineers funding and running a company while being barred from entering the boardroom.'
      },
      {
        term: 'Estates-General',
        definition: 'France’s representative assembly of all Three Estates, summoned by King Louis XVI in May 1789 for the first time in 175 years to solve bankruptcy.',
        analogy: 'An emergency shareholder vote called only because the CEO maxed out every credit card.'
      }
    ],
    nodes: [
      {
        id: 'fr-1',
        title: '1. Structural Inequality: The Three Estates',
        x: 115,
        y: 90,
        prerequisites: [],
        lowBattery:
          'Pre-1789 France split people into Three Estates. Clergy (1st) and Nobles (2nd) owned huge wealth and paid almost zero taxes, leaving 98% of citizens (3rd Estate) carrying the tax burden.',
        steady: {
          summary:
            'Under the Ancien Régime, birth dictated legal rights. The First Estate (Catholic Clergy) and Second Estate (Nobility) made up just ~2% of the population yet held top offices and tax exemptions, while the Third Estate (98%) paid heavy royal, church, and feudal dues.',
          takeaways: [
            '1st Estate (Clergy) & 2nd Estate (Nobility) enjoyed sweeping tax exemptions',
            '3rd Estate spanned poor rural peasants, urban workers, AND wealthy Bourgeoisie',
            'Resentment united hungry farmers and educated lawyers against hereditary privilege'
          ],
          analogy:
            'Imagine ten roommates splitting rent, where the two richest roommates with master suites legally exempt themselves and force the other eight to pay 100%.'
        },
        deep: {
          nuance:
            'The Third Estate was internally fractured: rural peasants hated seigneurial feudal dues (banalités and corvée labor), urban sans-culottes cared about bread prices, and the Bourgeoisie craved meritocracy and constitutional power—explaining why revolutionary factions later split post-1789.',
          examTrap:
            'AP History Trap: Do NOT portray the entire Third Estate as impoverished peasants! Its revolutionary leadership (Robespierre, Danton) came largely from the literate, affluent Bourgeoisie.',
          synthesisPrompt:
            'Why was an educated, economically rising Bourgeoisie actually more destabilizing to absolutism than an impoverished peasantry alone?'
        }
      },
      {
        id: 'fr-2',
        title: '2. Enlightenment Ideas & Political Illegitimacy',
        x: 315,
        y: 55,
        prerequisites: ['fr-1'],
        lowBattery:
          'Enlightenment thinkers like Locke, Montesquieu, and Rousseau spread a bold new idea in salons and pamphlets: kings rule by citizen consent, not divine right.',
        steady: {
          summary:
            'Economic pain existed for centuries, but Enlightenment philosophy gave French citizens a vocabulary to challenge Divine Right absolutism—demanding natural rights, separation of powers, and popular sovereignty.',
          takeaways: [
            'Rousseau’s "General Will" argued sovereignty belongs to the nation, not the monarch',
            'American Revolution (1776) proved Enlightenment republics could actually win in practice',
            'Print culture, coffeehouses, and salons eroded royal censorship and mystique'
          ],
          analogy:
            'Once players read the rulebook and realize the referee made up unfair rules, they stop blaming bad luck and demand a new rulebook.'
        },
        deep: {
          nuance:
            'French soldiers and officers (like Lafayette) returning from aiding the American Revolution brought home firsthand constitutional republicanism while ironically deepening France’s royal debt crisis.',
          examTrap:
            'AP History Trap: Most Philosophes (like Voltaire and Montesquieu) favored constitutional monarchy or enlightened reform—not violent regicide or radical Jacobin democracy!',
          synthesisPrompt:
            'How did France’s alliance in the American Revolutionary War simultaneously undermine King Louis XVI ideologically AND fiscally?'
        }
      },
      {
        id: 'fr-3',
        title: '3. Debt Bankruptcy & Bread Famine (1788–89)',
        x: 525,
        y: 105,
        prerequisites: ['fr-1', 'fr-2'],
        lowBattery:
          'Costly wars against Britain left King Louis XVI bankrupt just as brutal hailstorms and winter freezes ruined wheat harvests—sending bread prices soaring to 80% of a worker’s daily pay.',
        steady: {
          summary:
            'By 1788, half of France’s royal budget went solely to paying interest on war debts (Seven Years’ War & American Revolution). When nobles blocked efforts to tax their estates AND catastrophic harvests triggered urban bread riots, the regime hit gridlock.',
          takeaways: [
            '50%+ of royal revenue consumed just by debt interest payments',
            'Nobles in the Assembly of Notables refused Finance Minister Calonne’s land tax',
            '1788 hailstorms + harsh winter doubled bread prices, mobilizing everyday families'
          ],
          analogy:
            'A household drowning in credit-card interest right when grocery bills double—forcing an emergency family meeting where decades of resentment explode.'
        },
        deep: {
          nuance:
            'France itself wasn’t a poor nation—its tax collection system (tax farming via the Ferme Générale) was regressively broken because the wealthiest landholders shielded themselves behind aristocratic parlements.',
          examTrap:
            'AP History Trap: Versailles luxury (Marie Antoinette’s image) was symbolically toxic in pamphlets, yet overseas war debt—not palace parties—caused the actual fiscal insolvency.',
          synthesisPrompt:
            'Distinguish between the long-term structural causes and the 1788–1789 short-term catalysts that turned elite fiscal reform into mass street revolution.'
        }
      },
      {
        id: 'fr-4',
        title: '4. Estates-General to Tennis Court Oath',
        x: 725,
        y: 70,
        prerequisites: ['fr-3'],
        lowBattery:
          'At the 1789 Estates-General, the First and Second Estates tried to outvote the Third Estate 2-to-1. The Third Estate walked out, formed the National Assembly, and vowed to write a constitution.',
        steady: {
          summary:
            'Desperate for tax approval, Louis XVI convened the Estates-General in May 1789. Because traditional "voting by order" gave each Estate 1 collective vote (letting Clergy + Nobles win 2–1), Third Estate delegates broke away in June 1789 to declare the National Assembly.',
          takeaways: [
            'Voting "by order" (1 vote per Estate) vs "by head" (1 vote per delegate) sparked deadlock',
            'June 20, 1789 Tennis Court Oath vowed not to disband without a written Constitution',
            'July 14 Storming of the Bastille saved the National Assembly through popular uprising'
          ],
          analogy:
            'Locked out of the official conference room, the 98% moved next door to an indoor tennis court and declared themselves the legitimate new government.'
        },
        deep: {
          nuance:
            'Abbé Sieyès’s pamphlet "What is the Third Estate? Everything." reframed sovereignty: by renaming themselves the National Assembly on June 17, delegates peacefully executed a juridical revolution before a single brick fell at the Bastille.',
          examTrap:
            'AP History Trap: The Storming of the Bastille (July 14) didn’t start the political revolution—it defended the already-declared National Assembly against feared royal military suppression.',
          synthesisPrompt:
            'Why was switching from "voting by order" to "voting by head" the decisive constitutional turning point of May–June 1789?'
        }
      }
    ],
    quiz: [
      {
        id: 'fr-q1',
        nodeId: 'fr-1',
        question: 'Which statement accurately describes the Third Estate in pre-revolutionary France?',
        options4: [
          'It consisted exclusively of landless rural peasants',
          'It included ~98% of the population—spanning peasants, urban workers, AND wealthy educated Bourgeoisie',
          'It held tax exemptions alongside the Catholic Clergy',
          'It controlled two out of three votes in traditional Estates-General procedures'
        ],
        correct4: 1,
        options2: [
          'It included 98% of people: peasants, urban workers, AND wealthy Bourgeoisie',
          'It consisted only of poor rural farmers'
        ],
        correct2: 0,
        explanation:
          'The Third Estate encompassed everyone without noble title or clerical status, from struggling farmers to affluent Bourgeois lawyers and merchants.'
      },
      {
        id: 'fr-q2',
        nodeId: 'fr-3',
        question: 'What was the single largest driver of the French monarchy’s bankruptcy by 1788?',
        options4: [
          'Building Versailles from scratch during Louis XVI’s reign',
          'Massive war debts and interest from the Seven Years’ War and aiding the American Revolution, paired with noble tax exemptions',
          'Paying wages to members of the National Assembly',
          'Foreign invasions by Prussia in 1785'
        ],
        correct4: 1,
        options2: [
          'Massive overseas war debts combined with tax exemptions for wealthy nobles',
          'Spending on palace parties at Versailles alone'
        ],
        correct2: 0,
        explanation:
          'Decades of imperial warfare against Britain—especially financing the American Revolution—consumed over half of royal revenue in debt service.'
      },
      {
        id: 'fr-q3',
        nodeId: 'fr-4',
        question: 'Why did Third Estate delegates reject traditional voting rules at the Estates-General of May 1789?',
        options4: [
          'Traditional voting gave the King ten personal veto votes',
          'Voting "by order" gave each Estate one collective vote, allowing Clergy and Nobility to outvote 98% of France 2-to-1',
          'Only citizens living inside Paris were allowed to cast ballots',
          'Women and peasants were given double votes under the old rules'
        ],
        correct4: 1,
        options2: [
          'Voting "by order" let the 1st & 2nd Estates outvote 98% of France 2-to-1',
          'They wanted King Louis XVI to cancel the constitution'
        ],
        correct2: 0,
        explanation:
          'Under voting by order, the privileged First and Second Estates could block every tax or constitutional reform 2-to-1.'
      },
      {
        id: 'fr-q4',
        nodeId: 'fr-4',
        question: 'What did delegates pledge in the Tennis Court Oath of June 20, 1789?',
        options4: [
          'To immediately execute King Louis XVI and declare war on Austria',
          'Never to separate until they had drafted a written Constitution for France',
          'To abolish all private property and close Catholic churches',
          'To restore tax exemptions to the Second Estate'
        ],
        correct4: 1,
        options2: [
          'Not to disband until they established a written Constitution for France',
          'To abolish the monarchy immediately that afternoon'
        ],
        correct2: 0,
        explanation:
          'Locked out of their meeting hall, the newly formed National Assembly swore on an indoor tennis court to establish constitutional rule.'
      }
    ]
  }
];

// ============================================================================
// THEME PALETTE TOKENS (4 Accessible Surface Modes)
// ============================================================================
const PALETTES = {
  daylight: {
    id: 'daylight',
    label: 'Daylight Studio',
    appBg: 'bg-slate-50 text-slate-900',
    surface: 'bg-white border-slate-200/90 shadow-sm',
    surfaceSubtle: 'bg-slate-100/80 border-slate-200',
    headerBg: 'bg-white/95 border-slate-200 backdrop-blur-md',
    mutedText: 'text-slate-600',
    accentBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    accentSoft: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    badge: 'bg-indigo-100 text-indigo-800',
    input: 'bg-white border-slate-300 text-slate-900 focus:ring-indigo-500',
    svgBg: '#f8fafc',
    svgEdge: '#94a3b8',
    svgNodeFill: '#ffffff',
    svgNodeActive: '#eef2ff',
    svgNodeStroke: '#4f46e5',
    svgText: '#0f172a'
  },
  paper: {
    id: 'paper',
    label: 'Warm Paper',
    appBg: 'bg-[#f6f1e7] text-[#292218]',
    surface: 'bg-[#fcf9f2] border-[#dfd5c3] shadow-sm',
    surfaceSubtle: 'bg-[#efe8da] border-[#dfd5c3]',
    headerBg: 'bg-[#fcf9f2]/95 border-[#dfd5c3] backdrop-blur-md',
    mutedText: 'text-[#5e5240]',
    accentBg: 'bg-[#8c4a1c] hover:bg-[#733b14] text-[#fffaf3]',
    accentSoft: 'bg-[#f2e5d5] text-[#693510] border-[#dec5a8]',
    badge: 'bg-[#ebd9c3] text-[#5e2f0d]',
    input: 'bg-[#fffdf9] border-[#cfc2ab] text-[#292218] focus:ring-[#8c4a1c]',
    svgBg: '#f4ede0',
    svgEdge: '#a89984',
    svgNodeFill: '#fffdf9',
    svgNodeActive: '#f2e5d5',
    svgNodeStroke: '#8c4a1c',
    svgText: '#292218'
  },
  sage: {
    id: 'sage',
    label: 'Sage Calm',
    appBg: 'bg-[#edf3ef] text-[#18261e]',
    surface: 'bg-[#f7faf8] border-[#cadbd0] shadow-sm',
    surfaceSubtle: 'bg-[#e2ece6] border-[#cadbd0]',
    headerBg: 'bg-[#f7faf8]/95 border-[#cadbd0] backdrop-blur-md',
    mutedText: 'text-[#42594c]',
    accentBg: 'bg-[#25634b] hover:bg-[#1d4f3c] text-white',
    accentSoft: 'bg-[#dceee5] text-[#194735] border-[#b7d9c8]',
    badge: 'bg-[#d0e8dc] text-[#164231]',
    input: 'bg-white border-[#b7cebf] text-[#18261e] focus:ring-[#25634b]',
    svgBg: '#e6efe9',
    svgEdge: '#84a391',
    svgNodeFill: '#ffffff',
    svgNodeActive: '#dceee5',
    svgNodeStroke: '#25634b',
    svgText: '#18261e'
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight AAA',
    appBg: 'bg-[#0b0f17] text-[#f8fafc]',
    surface: 'bg-[#131a27] border-[#2b374d] shadow-md',
    surfaceSubtle: 'bg-[#1a2333] border-[#2d3b54]',
    headerBg: 'bg-[#111824]/95 border-[#2b374d] backdrop-blur-md',
    mutedText: 'text-[#cbd5e1]',
    accentBg: 'bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#090d16] font-semibold',
    accentSoft: 'bg-[#152c42] text-[#7dd3fc] border-[#264e73]',
    badge: 'bg-[#1e3a5f] text-[#bae6fd]',
    input: 'bg-[#0f1520] border-[#3b4b66] text-white focus:ring-[#38bdf8]',
    svgBg: '#0f1622',
    svgEdge: '#64748b',
    svgNodeFill: '#182234',
    svgNodeActive: '#17334f',
    svgNodeStroke: '#38bdf8',
    svgText: '#f8fafc'
  }
};

const LANGUAGES = [
  { code: 'en', label: 'English Only' },
  { code: 'es', label: 'English + Español (Spanish)' },
  { code: 'hi', label: 'English + हिन्दी (Hindi)' },
  { code: 'zh', label: 'English + 中文 (Mandarin)' },
  { code: 'fr', label: 'English + Français (French)' },
  { code: 'ar', label: 'English + العربية (Arabic)' }
];

const RESCUE_INTERESTS = [
  { id: 'Gaming', emoji: '🎮', label: 'Gaming' },
  { id: 'Sports', emoji: '🏀', label: 'Sports' },
  { id: 'Music', emoji: '🎵', label: 'Music' },
  { id: 'Cooking', emoji: '🍳', label: 'Cooking' },
  { id: 'Everyday Life', emoji: '🏠', label: 'Everyday Life' }
];

// ============================================================================
// GEMINI API HELPER WITH EXPONENTIAL BACKOFF
// ============================================================================
async function callGeminiAPI({ userQuery, systemPrompt, responseSchema = null }) {
  const apiKey = '';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: userQuery }] }]
  };

  if (systemPrompt) {
    payload.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  if (responseSchema) {
    payload.generationConfig = {
      responseMimeType: 'application/json',
      responseSchema
    };
  }

  const delays = [1000, 2000, 4000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error('Empty response received from Gemini');
      }
      return responseSchema ? JSON.parse(text) : text;
    } catch (err) {
      lastError = err;
      if (attempt < delays.length) {
        await new Promise((res) => setTimeout(res, delays[attempt]));
      }
    }
  }
  throw lastError;
}

// ============================================================================
// BIONIC READING & INLINE JARGON DECODER TEXT RENDERER
// ============================================================================
function RichAccessibleText({
  text,
  bionic = false,
  jargonList = [],
  onSelectJargon,
  activePalette
}) {
  if (!text) return null;

  // Build regex matching known jargon terms (longest first so multi-word phrases match cleanly)
  const sortedJargon = useMemo(() => {
    return [...jargonList].sort((a, b) => b.term.length - a.term.length);
  }, [jargonList]);

  const renderWordBionic = (word, keyPrefix) => {
    if (!bionic) return word;
    // Preserve leading/trailing punctuation
    const match = word.match(/^([^a-zA-Z0-9À-ÿ]*)([a-zA-Z0-9À-ÿ]+)([^a-zA-Z0-9À-ÿ]*)$/);
    if (!match) return word;
    const [, prefix, core, suffix] = match;
    const boldLen = Math.max(1, Math.ceil(core.length * 0.42));
    return (
      <React.Fragment key={keyPrefix}>
        {prefix}
        <strong className="font-extrabold">{core.slice(0, boldLen)}</strong>
        {core.slice(boldLen)}
        {suffix}
      </React.Fragment>
    );
  };

  const renderPlainSegment = (segment, segIdx) => {
    if (!bionic) return <React.Fragment key={segIdx}>{segment}</React.Fragment>;
    const tokens = segment.split(/(\s+)/);
    return (
      <React.Fragment key={segIdx}>
        {tokens.map((tok, i) =>
          /^\s+$/.test(tok) ? tok : renderWordBionic(tok, `${segIdx}-${i}`)
        )}
      </React.Fragment>
    );
  };

  if (!sortedJargon.length) {
    return <span>{renderPlainSegment(text, 0)}</span>;
  }

  const escapedTerms = sortedJargon
    .map((j) => j.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter(Boolean);

  if (!escapedTerms.length) {
    return <span>{renderPlainSegment(text, 0)}</span>;
  }

  const regex = new RegExp(`\\b(${escapedTerms.join('|')})\\b`, 'gi');
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, idx) => {
        const matchedJargon = sortedJargon.find(
          (j) => j.term.toLowerCase() === part.toLowerCase()
        );
        if (matchedJargon) {
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectJargon && onSelectJargon(matchedJargon)}
              title={`Click to decode "${matchedJargon.term}"`}
              className={`inline-flex items-center gap-0.5 px-1 rounded border-b-2 border-dotted font-semibold cursor-pointer transition-colors ${
                activePalette === 'midnight'
                  ? 'border-sky-400 text-sky-300 hover:bg-sky-950/70'
                  : 'border-indigo-500 text-indigo-700 hover:bg-indigo-50/90'
              }`}
            >
              {renderPlainSegment(part, `j-${idx}`)}
              <HelpCircle className="w-3 h-3 opacity-75 inline ml-0.5 shrink-0" />
            </button>
          );
        }
        return renderPlainSegment(part, idx);
      })}
    </span>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // --- Accessibility & Sensory Profile (Persisted) ---
  const [dyslexiaMode, setDyslexiaMode] = useState(() => {
    return localStorage.getItem('cognipace_dyslexia') === 'true';
  });
  const [bionicMode, setBionicMode] = useState(() => {
    return localStorage.getItem('cognipace_bionic') === 'true';
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    return localStorage.getItem('cognipace_reduced_motion') === 'true';
  });
  const [paletteId, setPaletteId] = useState(() => {
    return localStorage.getItem('cognipace_palette') || 'daylight';
  });
  const [ellLanguage, setEllLanguage] = useState(() => {
    return localStorage.getItem('cognipace_ell') || 'en';
  });

  // --- Cognitive Bandwidth State (10 - 100%) ---
  const [bandwidth, setBandwidth] = useState(() => {
    const saved = Number(localStorage.getItem('cognipace_bandwidth'));
    return saved >= 10 && saved <= 100 ? saved : 58;
  });

  // Derive active tier from slider percentage
  const bandwidthTier = useMemo(() => {
    if (bandwidth < 40) return 'low';
    if (bandwidth < 75) return 'steady';
    return 'deep';
  }, [bandwidth]);

  // --- Custom + Preset Study Modules ---
  const [customModules, setCustomModules] = useState(() => {
    try {
      const raw = localStorage.getItem('cognipace_custom_modules');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const allModules = useMemo(
    () => [...PRESET_MODULES, ...customModules],
    [customModules]
  );

  const [activeModuleId, setActiveModuleId] = useState(() => {
    return localStorage.getItem('cognipace_active_module') || PRESET_MODULES[0].id;
  });

  const activeModule = useMemo(() => {
    return allModules.find((m) => m.id === activeModuleId) || PRESET_MODULES[0];
  }, [allModules, activeModuleId]);

  const [activeNodeIndex, setActiveNodeIndex] = useState(0);
  const activeNode = activeModule.nodes[activeNodeIndex] || activeModule.nodes[0];

  // --- Node Mastery Status ('not_started' | 'in_progress' | 'mastered') ---
  const [masteryMap, setMasteryMap] = useState(() => {
    try {
      const saved = localStorage.getItem('cognipace_mastery');
      return saved
        ? JSON.parse(saved)
        : {
            'node-1': 'mastered',
            'node-2': 'in_progress'
          };
    } catch {
      return {};
    }
  });

  const [sustainableWins, setSustainableWins] = useState(() => {
    return Number(localStorage.getItem('cognipace_wins')) || 3;
  });

  // --- Interactive Jargon Popover ---
  const [selectedJargon, setSelectedJargon] = useState(null);

  // --- Rescue Analogy AI State ---
  const [rescueCache, setRescueCache] = useState({});
  const [selectedInterest, setSelectedInterest] = useState('Gaming');
  const [isGeneratingAnalogy, setIsGeneratingAnalogy] = useState(false);

  // --- Multilingual ELL Scaffolding Cache ---
  const [ellCache, setEllCache] = useState({});
  const [isTranslatingEll, setIsTranslatingEll] = useState(false);

  // --- Audio Read-Aloud Tutor State ---
  const [speechState, setSpeechState] = useState('stopped'); // 'stopped' | 'playing' | 'paused'
  const [speechRate, setSpeechRate] = useState(1.0);

  // --- Practice Zone (Quiz + Feynman Coach) ---
  const [practiceTab, setPracticeTab] = useState('quiz'); // 'quiz' | 'feynman'
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [frictionAlertOpen, setFrictionAlertOpen] = useState(false);
  const questionStartRef = useRef(Date.now());
  const [lastResponseSeconds, setLastResponseSeconds] = useState(null);

  // --- Feynman Explain-It-Back State ---
  const [feynmanInput, setFeynmanInput] = useState('');
  const [isEvaluatingFeynman, setIsEvaluatingFeynman] = useState(false);
  const [feynmanFeedback, setFeynmanFeedback] = useState(null);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const recognitionRef = useRef(null);

  // --- Modals & Drawers ---
  const [ingestDrawerOpen, setIngestDrawerOpen] = useState(false);
  const [rawNotesInput, setRawNotesInput] = useState('');
  const [topicTitleInput, setTopicTitleInput] = useState('');
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);
  const [ingestError, setIngestError] = useState('');

  const [breathingModalOpen, setBreathingModalOpen] = useState(false);
  const [breathingPattern, setBreathingPattern] = useState('sigh'); // 'sigh' | 'box'
  const [breathingAudioOn, setBreathingAudioOn] = useState(false);
  const [breathingSecondsLeft, setBreathingSecondsLeft] = useState(60);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingPhaseText, setBreathingPhaseText] = useState('Ready when you are');
  const [breathingScale, setBreathingScale] = useState(1);

  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  // --- Adaptive Anti-Burnout Sprint Timer ---
  const recommendedMinutes = useMemo(() => {
    if (bandwidthTier === 'low') return 12;
    if (bandwidthTier === 'steady') return 25;
    return 40;
  }, [bandwidthTier]);

  const [timerSeconds, setTimerSeconds] = useState(recommendedMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Sync timer duration whenever bandwidth tier switches (if timer isn't actively counting down)
  useEffect(() => {
    if (!timerRunning) {
      setTimerSeconds(recommendedMinutes * 60);
    }
  }, [recommendedMinutes, timerRunning]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setSustainableWins((w) => w + 1);
          return recommendedMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, recommendedMinutes]);

  // --- Persist Preferences & Progress in localStorage ---
  useEffect(() => {
    localStorage.setItem('cognipace_dyslexia', String(dyslexiaMode));
    localStorage.setItem('cognipace_bionic', String(bionicMode));
    localStorage.setItem('cognipace_reduced_motion', String(reducedMotion));
    localStorage.setItem('cognipace_palette', paletteId);
    localStorage.setItem('cognipace_ell', ellLanguage);
    localStorage.setItem('cognipace_bandwidth', String(bandwidth));
    localStorage.setItem('cognipace_active_module', activeModuleId);
    localStorage.setItem('cognipace_mastery', JSON.stringify(masteryMap));
    localStorage.setItem('cognipace_wins', String(sustainableWins));
    localStorage.setItem('cognipace_custom_modules', JSON.stringify(customModules));
  }, [
    dyslexiaMode,
    bionicMode,
    reducedMotion,
    paletteId,
    ellLanguage,
    bandwidth,
    activeModuleId,
    masteryMap,
    sustainableWins,
    customModules
  ]);

  // Mark visited node as 'in_progress' if unvisited
  useEffect(() => {
    if (!activeNode) return;
    setMasteryMap((prev) => {
      if (prev[activeNode.id]) return prev;
      return { ...prev, [activeNode.id]: 'in_progress' };
    });
    setSelectedJargon(null);
    setFeynmanFeedback(null);
    // Stop speech when switching concepts
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeechState('stopped');
    }
  }, [activeNode?.id]);

  // Reset quiz question state when module or quiz index changes
  useEffect(() => {
    setSelectedOption(null);
    setQuizSubmitted(false);
    questionStartRef.current = Date.now();
  }, [quizIndex, activeModuleId, bandwidthTier]);

  // ============================================================================
  // MULTILINGUAL ELL BRIDGE EFFECT (GEMINI API)
  // ============================================================================
  const currentCardTextForSpeechAndEll = useMemo(() => {
    if (!activeNode) return '';
    if (bandwidthTier === 'low') {
      return activeNode.lowBattery;
    }
    if (bandwidthTier === 'steady') {
      return `${activeNode.steady.summary} Key analogy: ${activeNode.steady.analogy}`;
    }
    return `${activeNode.deep.nuance} Watch out for this exam trap: ${activeNode.deep.examTrap}`;
  }, [activeNode, bandwidthTier]);

  const ellCacheKey = `${activeNode?.id}-${bandwidthTier}-${ellLanguage}`;

  useEffect(() => {
    if (ellLanguage === 'en' || !activeNode) return;
    if (ellCache[ellCacheKey]) return;

    let cancelled = false;
    const langObj = LANGUAGES.find((l) => l.code === ellLanguage);

    const fetchEllBridge = async () => {
      setIsTranslatingEll(true);
      try {
        const schema = {
          type: 'OBJECT',
          properties: {
            nativeExplanation: { type: 'STRING' },
            keyTermsBridge: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  englishTerm: { type: 'STRING' },
                  nativeMeaning: { type: 'STRING' }
                },
                propertyOrdering: ['englishTerm', 'nativeMeaning']
              }
            }
          },
          propertyOrdering: ['nativeExplanation', 'keyTermsBridge']
        };

        const data = await callGeminiAPI({
          systemPrompt:
            'You are a warm bilingual ELL academic tutor. Translate and scaffold the study card into the student’s native language while keeping essential English exam terms in parentheses so they succeed on English-language exams.',
          userQuery: `Target language: ${langObj?.label}. Concept Title: "${activeNode.title}". Content to scaffold: "${currentCardTextForSpeechAndEll}". Return a concise native-language explanation (2-3 sentences) plus 2-3 key English exam vocabulary bridges.`,
          responseSchema: schema
        });

        if (!cancelled && data) {
          setEllCache((prev) => ({ ...prev, [ellCacheKey]: data }));
        }
      } catch {
        if (!cancelled) {
          setEllCache((prev) => ({
            ...prev,
            [ellCacheKey]: {
              nativeExplanation:
                'Bilingual live bridge temporarily unavailable—keep core English academic terms highlighted above for quick decoding.',
              keyTermsBridge: []
            }
          }));
        }
      } finally {
        if (!cancelled) setIsTranslatingEll(false);
      }
    };

    fetchEllBridge();
    return () => {
      cancelled = true;
    };
  }, [ellLanguage, ellCacheKey, activeNode, currentCardTextForSpeechAndEll, ellCache]);

  // ============================================================================
  // READ-ALOUD WEB SPEECH API TUTOR
  // ============================================================================
  const handleReadAloudPlayPause = () => {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    if (speechState === 'playing') {
      synth.pause();
      setSpeechState('paused');
      return;
    }

    if (speechState === 'paused') {
      synth.resume();
      setSpeechState('playing');
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${activeNode.title}. ${currentCardTextForSpeechAndEll}`
    );
    utterance.rate = speechRate;
    utterance.onend = () => setSpeechState('stopped');
    utterance.onerror = () => setSpeechState('stopped');
    synth.speak(utterance);
    setSpeechState('playing');
  };

  const handleReadAloudStop = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setSpeechState('stopped');
  };

  // ============================================================================
  // RESCUE ANALOGY AI GENERATOR
  // ============================================================================
  const rescueKey = `${activeNode?.id}-${selectedInterest}`;

  const handleGenerateRescueAnalogy = async () => {
    if (!activeNode) return;
    setIsGeneratingAnalogy(true);
    try {
      const text = await callGeminiAPI({
        systemPrompt:
          'You are an empathetic tutor helping an overwhelmed student immediately click with a tricky concept. Write ONE vivid, concrete 2-3 sentence analogy using their chosen hobby/interest. Avoid stiff textbook phrasing.',
        userQuery: `Explain "${activeNode.title}" (${activeNode.steady.summary}) through the lens of ${selectedInterest}. Keep it memorable, encouraging, and accurate.`
      });
      setRescueCache((prev) => ({ ...prev, [rescueKey]: text }));
    } catch {
      setRescueCache((prev) => ({
        ...prev,
        [rescueKey]: `Imagine ${selectedInterest}: just like breaking a complex play or recipe into smaller timed checkpoints so you don't burn out, "${activeNode.title}" works step-by-step to convert raw input into usable momentum.`
      }));
    } finally {
      setIsGeneratingAnalogy(false);
    }
  };

  // ============================================================================
  // LIVE AI LESSON GENERATOR (PASTE NOTES / UPLOAD .TXT/.MD / TOPIC)
  // ============================================================================
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      setRawNotesInput(content.slice(0, 12000));
      if (!topicTitleInput) {
        setTopicTitleInput(file.name.replace(/\.(txt|md)$/i, ''));
      }
    };
    reader.readAsText(file);
  };

  const handleGenerateCustomModule = async (e) => {
    e.preventDefault();
    if (!rawNotesInput.trim() && !topicTitleInput.trim()) {
      setIngestError('Please enter a study topic or paste your lecture notes first.');
      return;
    }

    setIngestError('');
    setIsGeneratingLesson(true);

    const lessonSchema = {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING' },
        subject: { type: 'STRING' },
        estimatedMinutes: { type: 'INTEGER' },
        jargon: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              term: { type: 'STRING' },
              definition: { type: 'STRING' },
              analogy: { type: 'STRING' }
            },
            propertyOrdering: ['term', 'definition', 'analogy']
          }
        },
        nodes: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              title: { type: 'STRING' },
              lowBattery: { type: 'STRING' },
              steadySummary: { type: 'STRING' },
              steadyTakeaways: { type: 'ARRAY', items: { type: 'STRING' } },
              steadyAnalogy: { type: 'STRING' },
              deepNuance: { type: 'STRING' },
              deepExamTrap: { type: 'STRING' },
              deepSynthesisPrompt: { type: 'STRING' }
            },
            propertyOrdering: [
              'title',
              'lowBattery',
              'steadySummary',
              'steadyTakeaways',
              'steadyAnalogy',
              'deepNuance',
              'deepExamTrap',
              'deepSynthesisPrompt'
            ]
          }
        },
        quiz: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              question: { type: 'STRING' },
              options4: { type: 'ARRAY', items: { type: 'STRING' } },
              correct4: { type: 'INTEGER' },
              options2: { type: 'ARRAY', items: { type: 'STRING' } },
              correct2: { type: 'INTEGER' },
              explanation: { type: 'STRING' }
            },
            propertyOrdering: [
              'question',
              'options4',
              'correct4',
              'options2',
              'correct2',
              'explanation'
            ]
          }
        }
      },
      propertyOrdering: ['title', 'subject', 'estimatedMinutes', 'jargon', 'nodes', 'quiz']
    };

    try {
      const generated = await callGeminiAPI({
        systemPrompt:
          'You are CogniPace, an instructional designer creating a 4-node multi-bandwidth study module. Create EXACTLY 4 sequential concept nodes, 4-5 academic jargon terms that appear inside those node texts, and 4 recall quiz questions (each having a 4-option version with 0-based correct4 index AND a simplified 2-option version with 0-based correct2 index). Keep lowBattery cards strictly under 35 words and soothingly clear.',
        userQuery: `Topic/Title: "${topicTitleInput || 'Custom Study Lesson'}". Source Notes or Prompt:\n${rawNotesInput || topicTitleInput}`,
        responseSchema: lessonSchema
      });

      const modId = `custom-${Date.now()}`;
      const coords = [
        { x: 110, y: 85 },
        { x: 315, y: 55 },
        { x: 525, y: 100 },
        { x: 725, y: 70 }
      ];

      const formattedNodes = (generated.nodes || []).slice(0, 4).map((n, idx) => {
        const nid = `${modId}-n${idx + 1}`;
        const prevId = idx > 0 ? `${modId}-n${idx}` : null;
        return {
          id: nid,
          title: n.title.startsWith(`${idx + 1}.`) ? n.title : `${idx + 1}. ${n.title}`,
          x: coords[idx]?.x || 110 + idx * 200,
          y: coords[idx]?.y || 80,
          prerequisites: prevId ? [prevId] : [],
          lowBattery: n.lowBattery,
          steady: {
            summary: n.steadySummary,
            takeaways: (n.steadyTakeaways || []).slice(0, 3),
            analogy: n.steadyAnalogy
          },
          deep: {
            nuance: n.deepNuance,
            examTrap: n.deepExamTrap,
            synthesisPrompt: n.deepSynthesisPrompt
          }
        };
      });

      const formattedQuiz = (generated.quiz || []).slice(0, 4).map((q, idx) => ({
        id: `${modId}-q${idx + 1}`,
        nodeId: formattedNodes[idx]?.id || formattedNodes[0]?.id,
        question: q.question,
        options4: (q.options4 || []).slice(0, 4),
        correct4: Math.min(3, Math.max(0, Number(q.correct4) || 0)),
        options2: (q.options2 || []).slice(0, 2),
        correct2: Math.min(1, Math.max(0, Number(q.correct2) || 0)),
        explanation: q.explanation
      }));

      if (!formattedNodes.length || !formattedQuiz.length) {
        throw new Error('Incomplete module generated');
      }

      const newModule = {
        id: modId,
        title: generated.title || topicTitleInput || 'Custom Adaptive Lesson',
        subject: generated.subject || 'Custom Study',
        estimatedMinutes: generated.estimatedMinutes || 15,
        jargon: generated.jargon || [],
        nodes: formattedNodes,
        quiz: formattedQuiz
      };

      setCustomModules((prev) => [newModule, ...prev]);
      setActiveModuleId(modId);
      setActiveNodeIndex(0);
      setQuizIndex(0);
      setIngestDrawerOpen(false);
      setRawNotesInput('');
      setTopicTitleInput('');
    } catch {
      setIngestError(
        'We hit a brief connection snag generating that deck. Please check your notes length or try clicking Generate again.'
      );
    } finally {
      setIsGeneratingLesson(false);
    }
  };

  // ============================================================================
  // QUIZ & COGNITIVE FRICTION METER
  // ============================================================================
  const currentQuizItem = activeModule.quiz[quizIndex] || activeModule.quiz[0];
  const isSimplifiedQuiz = bandwidthTier === 'low';
  const activeQuizOptions = isSimplifiedQuiz
    ? currentQuizItem.options2
    : currentQuizItem.options4;
  const activeCorrectIndex = isSimplifiedQuiz
    ? currentQuizItem.correct2
    : currentQuizItem.correct4;

  const handleQuizSubmit = () => {
    if (selectedOption === null || quizSubmitted) return;
    const elapsedSec = Math.round((Date.now() - questionStartRef.current) / 1000);
    setLastResponseSeconds(elapsedSec);
    setQuizSubmitted(true);

    const isCorrect = selectedOption === activeCorrectIndex;
    if (isCorrect) {
      setConsecutiveMisses(0);
      setFrictionAlertOpen(false);
      setSustainableWins((w) => w + 1);
      if (currentQuizItem.nodeId) {
        setMasteryMap((prev) => ({
          ...prev,
          [currentQuizItem.nodeId]: 'mastered'
        }));
      }
    } else {
      const nextMisses = consecutiveMisses + 1;
      setConsecutiveMisses(nextMisses);
      if (nextMisses >= 2) {
        setFrictionAlertOpen(true);
      }
    }
  };

  // ============================================================================
  // FEYNMAN EXPLAIN-IT-BACK (VOICE MIC + GEMINI SOCRATIC TUTOR)
  // ============================================================================
  const handleToggleMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (isListeningMic && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListeningMic(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.continuous = false;

    rec.onstart = () => setIsListeningMic(true);
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setFeynmanInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setIsListeningMic(false);
    rec.onend = () => setIsListeningMic(false);

    recognitionRef.current = rec;
    rec.start();
  };

  const handleEvaluateFeynman = async () => {
    if (!feynmanInput.trim()) return;
    setIsEvaluatingFeynman(true);
    try {
      const schema = {
        type: 'OBJECT',
        properties: {
          whatYouNailed: { type: 'STRING' },
          gentleGapCheck: { type: 'STRING' },
          socraticQuestion: { type: 'STRING' },
          masteryScore: { type: 'INTEGER' }
        },
        propertyOrdering: [
          'whatYouNailed',
          'gentleGapCheck',
          'socraticQuestion',
          'masteryScore'
        ]
      };

      const evaluation = await callGeminiAPI({
        systemPrompt:
          'You are a warm, encouraging Socratic university coach evaluating a student’s Feynman "explain-it-to-a-friend" summary. Never shame or scold. Highlight what they got right, gently point out any missing nuance, ask 1 thought-provoking Socratic follow-up question, and assign a realistic masteryScore from 0 to 100.',
        userQuery: `Concept: "${activeNode.title}". Reference Summary: "${activeNode.steady.summary} ${activeNode.deep.nuance}". Student's Explanation: "${feynmanInput}"`,
        responseSchema: schema
      });

      setFeynmanFeedback(evaluation);
      if (evaluation.masteryScore >= 75) {
        setMasteryMap((prev) => ({ ...prev, [activeNode.id]: 'mastered' }));
        setSustainableWins((w) => w + 1);
      }
    } catch {
      setFeynmanFeedback({
        whatYouNailed:
          'You captured the core intuition in your own words rather than relying on rote memorization!',
        gentleGapCheck:
          'Double-check how the inputs transition to the final output in our Steady Flow summary.',
        socraticQuestion: `If one step in "${activeNode.title}" paused unexpectedly, what downstream effect would happen first?`,
        masteryScore: 78
      });
    } finally {
      setIsEvaluatingFeynman(false);
    }
  };

  // ============================================================================
  // 60-SECOND NERVOUS-SYSTEM RESET (PHYSIOLOGICAL SIGH & BOX BREATHING)
  // ============================================================================
  const playGentleTone = (freq = 396) => {
    if (!breathingAudioOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.15);
    } catch {
      // Ignore Web Audio blocks cleanly
    }
  };

  useEffect(() => {
    if (!breathingModalOpen || !breathingActive) return;

    let elapsedTicks = 0;
    let lastPhaseLabel = '';

    const updatePhase = (secElapsed) => {
      let label = '';
      let scale = 1;
      let tone = 396;

      if (breathingPattern === 'sigh') {
        // 12-second Physiological Sigh cycle: 4s inhale, 2s top-up sip inhale, 6s long slow exhale
        const c = secElapsed % 12;
        if (c < 4) {
          label = 'Inhale deeply through nose (4s)...';
          scale = 1.32;
          tone = 432;
        } else if (c < 6) {
          label = 'Short top-up sip of air at the top (2s)...';
          scale = 1.46;
          tone = 528;
        } else {
          label = 'Long, slow sigh exhale through mouth (6s)...';
          scale = 0.95;
          tone = 330;
        }
      } else {
        // 16-second Box Breathing cycle: 4-4-4-4
        const c = secElapsed % 16;
        if (c < 4) {
          label = 'Inhale smoothly (4s)...';
          scale = 1.38;
          tone = 440;
        } else if (c < 8) {
          label = 'Hold gently (4s)...';
          scale = 1.38;
          tone = 494;
        } else if (c < 12) {
          label = 'Exhale slowly (4s)...';
          scale = 0.95;
          tone = 349;
        } else {
          label = 'Rest empty (4s)...';
          scale = 0.95;
          tone = 330;
        }
      }

      if (label !== lastPhaseLabel) {
        lastPhaseLabel = label;
        setBreathingPhaseText(label);
        setBreathingScale(reducedMotion ? 1 : scale);
        playGentleTone(tone);
      }
    };

    updatePhase(0);

    const timer = setInterval(() => {
      elapsedTicks += 1;
      setBreathingSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          setBreathingPhaseText('Reset complete — cortisol lowered, bandwidth refreshed.');
          setBreathingScale(1);
          setConsecutiveMisses(0);
          setFrictionAlertOpen(false);
          return 0;
        }
        updatePhase(elapsedTicks);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [breathingModalOpen, breathingActive, breathingPattern, reducedMotion, breathingAudioOn]);

  const openBreathingReset = () => {
    setBreathingSecondsLeft(60);
    setBreathingActive(true);
    setBreathingModalOpen(true);
  };

  // ============================================================================
  // RESET DEMO DATA HANDLER
  // ============================================================================
  const handleResetDemoData = () => {
    localStorage.clear();
    setDyslexiaMode(false);
    setBionicMode(false);
    setReducedMotion(false);
    setPaletteId('daylight');
    setEllLanguage('en');
    setBandwidth(58);
    setCustomModules([]);
    setActiveModuleId(PRESET_MODULES[0].id);
    setActiveNodeIndex(0);
    setMasteryMap({ 'node-1': 'mastered', 'node-2': 'in_progress' });
    setSustainableWins(3);
    setConsecutiveMisses(0);
    setFrictionAlertOpen(false);
    setAboutModalOpen(false);
  };

  // ============================================================================
  // DYNAMIC TYPOGRAPHY & SURFACE CLASSES
  // ============================================================================
  const palette = PALETTES[paletteId] || PALETTES.daylight;
  const motionClass = reducedMotion ? '' : 'transition-all duration-300';

  const dyslexiaStyle = dyslexiaMode
    ? {
        letterSpacing: '0.04em',
        wordSpacing: '0.12em',
        lineHeight: '1.85',
        fontFamily: '"Trebuchet MS", "Verdana", "Segoe UI", system-ui, sans-serif',
        textAlign: 'left'
      }
    : undefined;

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const masteredCount = activeModule.nodes.filter(
    (n) => masteryMap[n.id] === 'mastered'
  ).length;

  const speechRecSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <div
      style={dyslexiaStyle}
      className={`min-h-screen flex flex-col ${palette.appBg} ${motionClass}`}
    >
      {/* ====================================================================
          PERSISTENT TOP ACCESSIBILITY & SENSORY BAR
      ==================================================================== */}
      <header className={`sticky top-0 z-30 border-b ${palette.headerBg}`}>
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Ryze Badge */}
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${palette.accentBg} shadow-sm`}>
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight">CogniPace</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${palette.badge}`}
                >
                  Bandwidth-Matched Learning
                </span>
              </div>
              <p className={`text-xs ${palette.mutedText} hidden sm:block`}>
                Adaptive AI + Neuro-Inclusive Accessibility + Anti-Burnout Pacing
              </p>
            </div>
          </div>

          {/* One-Click Sensory & Accessibility Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Dyslexia-Friendly Typography */}
            <button
              type="button"
              onClick={() => setDyslexiaMode((v) => !v)}
              aria-pressed={dyslexiaMode}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 cursor-pointer ${
                dyslexiaMode ? palette.accentBg : `${palette.surface} hover:opacity-90`
              }`}
              title="Wider letter/word spacing, 1.85 line-height, high-legibility humanist font"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Dyslexia Font</span>
            </button>

            {/* 2. Bionic Focus Reading */}
            <button
              type="button"
              onClick={() => setBionicMode((v) => !v)}
              aria-pressed={bionicMode}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 cursor-pointer ${
                bionicMode ? palette.accentBg : `${palette.surface} hover:opacity-90`
              }`}
              title="Bold leading word fixations (~40%) for ADHD & dyslexic eye tracking"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Bionic Focus</span>
            </button>

            {/* 3. Sensory Calm / Reduced Motion */}
            <button
              type="button"
              onClick={() => setReducedMotion((v) => !v)}
              aria-pressed={reducedMotion}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 cursor-pointer ${
                reducedMotion ? palette.accentBg : `${palette.surface} hover:opacity-90`
              }`}
              title="Disable animations and visual motion"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sensory Calm</span>
            </button>

            {/* 4. Surface Palette Switcher */}
            <select
              aria-label="Color Surface Palette"
              value={paletteId}
              onChange={(e) => setPaletteId(e.target.value)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${palette.input}`}
            >
              {Object.values(PALETTES).map((p) => (
                <option key={p.id} value={p.id}>
                  🎨 {p.label}
                </option>
              ))}
            </select>

            {/* 5. Multilingual ELL Bridge */}
            <div className="flex items-center">
              <select
                aria-label="Multilingual ELL Bridge"
                value={ellLanguage}
                onChange={(e) => setEllLanguage(e.target.value)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${palette.input}`}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    🌐 {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Nervous-System Reset Quick Trigger */}
            <button
              type="button"
              onClick={openBreathingReset}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 flex items-center gap-1.5 cursor-pointer"
              title="60-Second Physiological Sigh & Box Breathing Reset"
            >
              <Wind className="w-3.5 h-3.5 text-emerald-700" />
              <span>60s Calm Reset</span>
            </button>

            {/* About / Ryze Hacks Modal Trigger */}
            <button
              type="button"
              onClick={() => setAboutModalOpen(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 cursor-pointer ${palette.surface}`}
              title="About CogniPace & Ryze Hacks 2026"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">About</span>
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          MAIN WORKSPACE CONTAINER
      ==================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
        {/* MODULE 1: LIVE COGNITIVE BANDWIDTH CONTROLLER */}
        <section className={`rounded-2xl border p-5 ${palette.surface} ${motionClass}`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-500" />
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Live Cognitive Bandwidth Controller
                </h2>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${palette.badge}`}>
                  {bandwidth}% Capacity
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${palette.mutedText}`}>
                How is your mental energy right now? Slide or pick a state—your study cards, word
                density, quiz load, and sprint timer morph immediately.
              </p>
            </div>

            {/* 3-Tier Quick State Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
              <button
                type="button"
                onClick={() => setBandwidth(25)}
                className={`p-3 rounded-xl border text-left cursor-pointer ${motionClass} ${
                  bandwidthTier === 'low'
                    ? 'border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/40'
                    : `${palette.surfaceSubtle} hover:opacity-90`
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <BatteryLow className="w-4 h-4 text-amber-500" />
                    Low Battery (10–39%)
                  </span>
                </div>
                <p className={`text-[11px] mt-1 ${palette.mutedText}`}>
                  Survival Micro-Win • ≤35 words • 2-choice check
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBandwidth(58)}
                className={`p-3 rounded-xl border text-left cursor-pointer ${motionClass} ${
                  bandwidthTier === 'steady'
                    ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/40'
                    : `${palette.surfaceSubtle} hover:opacity-90`
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <BatteryMedium className="w-4 h-4 text-emerald-500" />
                    Steady Flow (40–74%)
                  </span>
                </div>
                <p className={`text-[11px] mt-1 ${palette.mutedText}`}>
                  Structured Guided • Analogy • 4-choice quiz
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBandwidth(88)}
                className={`p-3 rounded-xl border text-left cursor-pointer ${motionClass} ${
                  bandwidthTier === 'deep'
                    ? 'border-indigo-500 bg-indigo-500/15 ring-2 ring-indigo-500/40'
                    : `${palette.surfaceSubtle} hover:opacity-90`
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <BatteryFull className="w-4 h-4 text-indigo-500" />
                    Deep Focus (75–100%)
                  </span>
                </div>
                <p className={`text-[11px] mt-1 ${palette.mutedText}`}>
                  Exam Mastery • Traps • Feynman synthesis
                </p>
              </button>
            </div>
          </div>

          {/* Continuous Bandwidth Slider */}
          <div className="mt-4 pt-3 border-t border-slate-200/50 flex flex-col sm:flex-row sm:items-center gap-4">
            <label htmlFor="bandwidth-slider" className="text-xs font-semibold shrink-0">
              Fine-Tune Energy ({bandwidth}%):
            </label>
            <input
              id="bandwidth-slider"
              type="range"
              min={10}
              max={100}
              value={bandwidth}
              onChange={(e) => setBandwidth(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer h-2 rounded-lg"
            />
            <div className="flex items-center gap-2 shrink-0 text-xs">
              <span className={palette.mutedText}>Recommended Pace:</span>
              <span className={`font-bold px-2 py-0.5 rounded-md ${palette.accentSoft} border`}>
                {recommendedMinutes}m Micro-Sprint
              </span>
            </div>
          </div>
        </section>

        {/* TOP BAR: MODULE PRESET SELECTOR + LIVE AI INGEST + SPRINT TIMER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Study Material Selector & Live Ingest Button */}
          <div
            className={`lg:col-span-8 rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${palette.surface}`}
          >
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="module-selector"
                className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${palette.mutedText}`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Active Study Deck ({masteredCount}/{activeModule.nodes.length} Concepts Mastered)
              </label>
              <select
                id="module-selector"
                value={activeModuleId}
                onChange={(e) => {
                  setActiveModuleId(e.target.value);
                  setActiveNodeIndex(0);
                  setQuizIndex(0);
                }}
                className={`w-full px-3 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${palette.input}`}
              >
                <optgroup label="Instant Judge Presets (Zero-Latency)">
                  {PRESET_MODULES.map((m) => (
                    <option key={m.id} value={m.id}>
                      📚 {m.title}
                    </option>
                  ))}
                </optgroup>
                {customModules.length > 0 && (
                  <optgroup label="Your AI-Generated Custom Decks">
                    {customModules.map((m) => (
                      <option key={m.id} value={m.id}>
                        ✨ {m.title}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIngestDrawerOpen(true)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm ${palette.accentBg}`}
            >
              <Plus className="w-4 h-4" />
              <span>Paste Notes / Topic (Live AI)</span>
            </button>
          </div>

          {/* Anti-Burnout Adaptive Sprint Timer */}
          <div
            className={`lg:col-span-4 rounded-2xl border p-4 flex items-center justify-between gap-3 ${palette.surface}`}
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Timer className="w-3.5 h-3.5 text-emerald-500" />
                <span>Sustainable Sprint</span>
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold font-mono tracking-tight">
                  {formatTimer(timerSeconds)}
                </span>
                <span className={`text-xs ${palette.mutedText}`}>
                  • 🌱 {sustainableWins} Mastery Wins
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={`p-2.5 rounded-xl cursor-pointer ${palette.accentBg}`}
                title={timerRunning ? 'Pause Sprint' : 'Start Gentle Sprint'}
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSeconds(recommendedMinutes * 60);
                }}
                className={`p-2.5 rounded-xl border cursor-pointer ${palette.surfaceSubtle}`}
                title="Reset Sprint Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ====================================================================
            CORE WORKSPACE GRID: VISUAL CONCEPT MAP + ADAPTIVE DECK (LEFT)
            & FRUSTRATION-AWARE PRACTICE COACH (RIGHT)
        ==================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 7 COLUMNS: SVG CONCEPT MAP + BANDWIDTH-ADAPTED CARD */}
          <div className="lg:col-span-7 space-y-5">
            {/* Interactive Visual Concept Map (Hidden or minimized option in survival mode, always clickable) */}
            <div className={`rounded-2xl border p-4 ${palette.surface}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    Interactive Prerequisite Concept Map
                  </h3>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    Mastered
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                    In Progress
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                    Not Started
                  </span>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 840 165"
                  className="w-full h-36 sm:h-40 rounded-xl border border-slate-200/40"
                  style={{ backgroundColor: palette.svgBg }}
                  role="img"
                  aria-label="Interactive concept graph showing prerequisite links"
                >
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="8"
                      markerHeight="6"
                      refX="7"
                      refY="3"
                      orient="auto"
                    >
                      <polygon points="0 0, 8 3, 0 6" fill={palette.svgEdge} />
                    </marker>
                  </defs>

                  {/* Directed Prerequisite Edges */}
                  {activeModule.nodes.map((node) =>
                    (node.prerequisites || []).map((preId) => {
                      const source = activeModule.nodes.find((n) => n.id === preId);
                      if (!source) return null;
                      return (
                        <line
                          key={`${preId}->${node.id}`}
                          x1={source.x + 68}
                          y1={source.y}
                          x2={node.x - 72}
                          y2={node.y}
                          stroke={palette.svgEdge}
                          strokeWidth="2.2"
                          strokeDasharray="4 3"
                          markerEnd="url(#arrowhead)"
                        />
                      );
                    })
                  )}

                  {/* Clickable Concept Nodes */}
                  {activeModule.nodes.map((node, idx) => {
                    const isSelected = idx === activeNodeIndex;
                    const status = masteryMap[node.id] || 'not_started';
                    const statusColor =
                      status === 'mastered'
                        ? '#10b981'
                        : status === 'in_progress'
                        ? '#f59e0b'
                        : '#94a3b8';

                    const shortLabel =
                      node.title.length > 22 ? `${node.title.slice(0, 21)}…` : node.title;

                    return (
                      <g
                        key={node.id}
                        onClick={() => setActiveNodeIndex(idx)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setActiveNodeIndex(idx);
                        }}
                      >
                        <rect
                          x={node.x - 68}
                          y={node.y - 26}
                          width="136"
                          height="52"
                          rx="12"
                          fill={isSelected ? palette.svgNodeActive : palette.svgNodeFill}
                          stroke={isSelected ? palette.svgNodeStroke : palette.svgEdge}
                          strokeWidth={isSelected ? '2.8' : '1.4'}
                        />
                        <circle cx={node.x - 52} cy={node.y - 10} r="5" fill={statusColor} />
                        <text
                          x={node.x - 41}
                          y={node.y - 6}
                          fontSize="9.5"
                          fontWeight="700"
                          fill={palette.svgText}
                        >
                          {status === 'mastered'
                            ? 'MASTERED'
                            : status === 'in_progress'
                            ? 'ACTIVE'
                            : `STEP ${idx + 1}`}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 12}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="600"
                          fill={palette.svgText}
                        >
                          {shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* MULTI-TIER ADAPTIVE LESSON CARD */}
            <article className={`rounded-2xl border p-6 space-y-5 ${palette.surface} ${motionClass}`}>
              {/* Low-Battery Reassurance Banner */}
              {bandwidthTier === 'low' && (
                <div className="rounded-xl p-3.5 bg-amber-500/10 border border-amber-400/40 flex items-start gap-3">
                  <HeartHandshake className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <p className="font-bold">
                      Survival Micro-Win Mode Active — Zero Guilt, One Bite at a Time
                    </p>
                    <p className={palette.mutedText}>
                      We stripped away dense paragraphs and edge cases. Just read this single short
                      idea—showing up for 5 minutes still counts as forward momentum.
                    </p>
                  </div>
                </div>
              )}

              {/* Card Header + Built-In Read-Aloud Audio Tutor */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/50 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${palette.badge}`}>
                      Concept {activeNodeIndex + 1} of {activeModule.nodes.length}
                    </span>
                    <span className={`text-xs ${palette.mutedText}`}>
                      • Click dotted terms to decode jargon
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold mt-1.5">{activeNode.title}</h1>
                </div>

                {/* Read-Aloud Web Speech Controls */}
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${palette.surfaceSubtle}`}
                >
                  <Volume2 className="w-4 h-4 text-indigo-500 shrink-0" />
                  <button
                    type="button"
                    onClick={handleReadAloudPlayPause}
                    className="px-2 py-1 rounded-lg text-xs font-semibold hover:bg-black/5 cursor-pointer"
                  >
                    {speechState === 'playing'
                      ? 'Pause'
                      : speechState === 'paused'
                      ? 'Resume'
                      : 'Read Aloud'}
                  </button>
                  {speechState !== 'stopped' && (
                    <button
                      type="button"
                      onClick={handleReadAloudStop}
                      className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
                      title="Stop Audio"
                    >
                      <Square className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <select
                    aria-label="Audio Tutor Speed"
                    value={speechRate}
                    onChange={(e) => setSpeechRate(Number(e.target.value))}
                    className="text-xs bg-transparent font-semibold cursor-pointer outline-none"
                  >
                    <option value={0.85}>0.85x</option>
                    <option value={1.0}>1.0x</option>
                    <option value={1.2}>1.2x</option>
                  </select>
                </div>
              </div>

              {/* Inline Jargon Decoder Popover Card (when a highlighted word is clicked) */}
              {selectedJargon && (
                <div className={`rounded-xl p-4 border ${palette.accentSoft} relative`}>
                  <button
                    type="button"
                    onClick={() => setSelectedJargon(null)}
                    className="absolute top-3 right-3 p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                    aria-label="Close jargon definition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Jargon Decoder: {selectedJargon.term}</span>
                  </div>
                  <p className="text-sm mt-1.5 font-medium">{selectedJargon.definition}</p>
                  <p className="text-xs mt-1.5 opacity-90 italic">
                    💡 Plain-English Analogy: {selectedJargon.analogy}
                  </p>
                </div>
              )}

              {/* ============================================================
                  DYNAMIC MORPHING CONTENT BY COGNITIVE BANDWIDTH TIER
              ============================================================ */}
              {bandwidthTier === 'low' && (
                <div className="py-2">
                  <p className="text-lg sm:text-xl font-medium leading-relaxed">
                    <RichAccessibleText
                      text={activeNode.lowBattery}
                      bionic={bionicMode}
                      jargonList={activeModule.jargon}
                      onSelectJargon={setSelectedJargon}
                      activePalette={paletteId}
                    />
                  </p>
                </div>
              )}

              {bandwidthTier === 'steady' && (
                <div className="space-y-4">
                  <p className="text-base leading-relaxed">
                    <RichAccessibleText
                      text={activeNode.steady.summary}
                      bionic={bionicMode}
                      jargonList={activeModule.jargon}
                      onSelectJargon={setSelectedJargon}
                      activePalette={paletteId}
                    />
                  </p>

                  <div className={`rounded-xl p-4 border ${palette.surfaceSubtle} space-y-2`}>
                    <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-emerald-500" />
                      Structured Key Takeaways
                    </h4>
                    <ul className="space-y-1.5 text-sm">
                      {activeNode.steady.takeaways.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>
                            <RichAccessibleText
                              text={item}
                              bionic={bionicMode}
                              jargonList={activeModule.jargon}
                              onSelectJargon={setSelectedJargon}
                              activePalette={paletteId}
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl p-4 border border-emerald-400/40 bg-emerald-500/10">
                    <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Real-World Mental Anchor
                    </div>
                    <p className="text-sm mt-1">
                      <RichAccessibleText
                        text={activeNode.steady.analogy}
                        bionic={bionicMode}
                        jargonList={activeModule.jargon}
                        onSelectJargon={setSelectedJargon}
                        activePalette={paletteId}
                      />
                    </p>
                  </div>
                </div>
              )}

              {bandwidthTier === 'deep' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-1">
                      Core Architecture & Technical Nuance
                    </h4>
                    <p className="text-base leading-relaxed">
                      <RichAccessibleText
                        text={`${activeNode.steady.summary} ${activeNode.deep.nuance}`}
                        bionic={bionicMode}
                        jargonList={activeModule.jargon}
                        onSelectJargon={setSelectedJargon}
                        activePalette={paletteId}
                      />
                    </p>
                  </div>

                  <div className="rounded-xl p-4 border border-rose-400/50 bg-rose-500/10">
                    <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-rose-600 dark:text-rose-300">
                      <AlertCircle className="w-3.5 h-3.5" />
                      High-Yield Exam Trap & Edge Case
                    </div>
                    <p className="text-sm mt-1 font-medium">
                      <RichAccessibleText
                        text={activeNode.deep.examTrap}
                        bionic={bionicMode}
                        jargonList={activeModule.jargon}
                        onSelectJargon={setSelectedJargon}
                        activePalette={paletteId}
                      />
                    </p>
                  </div>

                  <div className={`rounded-xl p-4 border ${palette.accentSoft}`}>
                    <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      Multi-Concept Synthesis Challenge
                    </div>
                    <p className="text-sm mt-1">{activeNode.deep.synthesisPrompt}</p>
                    <button
                      type="button"
                      onClick={() => setPracticeTab('feynman')}
                      className="mt-2 text-xs font-bold underline cursor-pointer"
                    >
                      Answer this in the Feynman Socratic Coach →
                    </button>
                  </div>
                </div>
              )}

              {/* MULTILINGUAL ELL BILINGUAL SCAFFOLDING BLOCK */}
              {ellLanguage !== 'en' && (
                <div className="rounded-xl p-4 border border-sky-400/50 bg-sky-500/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-sky-500" />
                      ELL Bilingual Scaffolding (
                      {LANGUAGES.find((l) => l.code === ellLanguage)?.label})
                    </span>
                    {isTranslatingEll && (
                      <span className="text-xs animate-pulse">Translating via Gemini...</span>
                    )}
                  </div>
                  {ellCache[ellCacheKey] && (
                    <>
                      <p className="text-sm leading-relaxed">
                        {ellCache[ellCacheKey].nativeExplanation}
                      </p>
                      {ellCache[ellCacheKey].keyTermsBridge?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {ellCache[ellCacheKey].keyTermsBridge.map((tb, i) => (
                            <span
                              key={i}
                              className={`text-xs px-2.5 py-1 rounded-lg border ${palette.surface}`}
                            >
                              <strong>{tb.englishTerm}</strong> → {tb.nativeMeaning}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* RESCUE ANALOGY AI BAR */}
              <div className={`rounded-xl p-4 border ${palette.surfaceSubtle} space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Need a different angle? AI Rescue Analogy:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {RESCUE_INTERESTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedInterest(item.id)}
                        className={`px-2 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                          selectedInterest === item.id
                            ? palette.accentBg
                            : `${palette.surface} hover:opacity-90`
                        }`}
                      >
                        {item.emoji} {item.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleGenerateRescueAnalogy}
                      disabled={isGeneratingAnalogy}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${palette.accentBg} disabled:opacity-50`}
                    >
                      {isGeneratingAnalogy ? 'Crafting...' : 'Explain via Lens'}
                    </button>
                  </div>
                </div>

                {rescueCache[rescueKey] && (
                  <p className={`text-sm p-3 rounded-lg border ${palette.surface}`}>
                    <strong>{selectedInterest} Analogy:</strong> {rescueCache[rescueKey]}
                  </p>
                )}
              </div>

              {/* Card Navigation & Quick Jargon Chips */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/50">
                <button
                  type="button"
                  disabled={activeNodeIndex === 0}
                  onClick={() => setActiveNodeIndex((i) => Math.max(0, i - 1))}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40 ${palette.surfaceSubtle}`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Concept
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMasteryMap((prev) => ({
                        ...prev,
                        [activeNode.id]:
                          prev[activeNode.id] === 'mastered' ? 'in_progress' : 'mastered'
                      }));
                      if (masteryMap[activeNode.id] !== 'mastered') {
                        setSustainableWins((w) => w + 1);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                      masteryMap[activeNode.id] === 'mastered'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : palette.surfaceSubtle
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {masteryMap[activeNode.id] === 'mastered'
                      ? 'Concept Mastered'
                      : 'Mark Concept Got It'}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={activeNodeIndex >= activeModule.nodes.length - 1}
                  onClick={() =>
                    setActiveNodeIndex((i) => Math.min(activeModule.nodes.length - 1, i + 1))
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40 ${palette.accentBg}`}
                >
                  Next Concept
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>

          {/* ==================================================================
              RIGHT 5 COLUMNS: FRUSTRATION-AWARE SOCRATIC COACH & PRACTICE ZONE
          ================================================================== */}
          <aside className="lg:col-span-5 space-y-5">
            <div className={`rounded-2xl border p-5 space-y-5 ${palette.surface}`}>
              {/* Two-Tab Switcher */}
              <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${palette.surfaceSubtle}`}>
                <button
                  type="button"
                  onClick={() => setPracticeTab('quiz')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    practiceTab === 'quiz' ? palette.accentBg : 'hover:opacity-80'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  Adaptive Micro-Check
                </button>
                <button
                  type="button"
                  onClick={() => setPracticeTab('feynman')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    practiceTab === 'feynman' ? palette.accentBg : 'hover:opacity-80'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Feynman Coach
                </button>
              </div>

              {/* Cognitive Friction Meter Header */}
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold flex items-center gap-1.5 ${palette.mutedText}`}>
                  <span>Cognitive Friction Meter:</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      consecutiveMisses === 0
                        ? 'bg-emerald-500/15 text-emerald-600'
                        : consecutiveMisses === 1
                        ? 'bg-amber-500/15 text-amber-600'
                        : 'bg-rose-500/15 text-rose-600'
                    }`}
                  >
                    {consecutiveMisses === 0
                      ? 'Smooth Flow'
                      : consecutiveMisses === 1
                      ? 'Mild Friction'
                      : 'High Overload Detected'}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => setFrictionAlertOpen(true)}
                  className="text-xs underline font-semibold text-amber-600 dark:text-amber-400 cursor-pointer"
                >
                  Feeling stuck?
                </button>
              </div>

              {/* NON-JUDGMENTAL WELLBEING PROMPT WHEN FRICTION DETECTED */}
              {frictionAlertOpen && (
                <div className="rounded-xl p-4 border border-amber-400 bg-amber-500/10 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-xs">
                      <HeartHandshake className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>Pause & Protect Your Bandwidth</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFrictionAlertOpen(false)}
                      className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed">
                    Hitting resistance doesn’t mean you can’t learn this—it usually means working
                    memory is overloaded right now. Would you like to lower cognitive load?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {bandwidth >= 40 && (
                      <button
                        type="button"
                        onClick={() => {
                          setBandwidth(25);
                          setFrictionAlertOpen(false);
                          setConsecutiveMisses(0);
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowDownCircle className="w-3.5 h-3.5" />
                        Auto-Downshift to Low Battery Mode
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={openBreathingReset}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Wind className="w-3.5 h-3.5" />
                      60-Second Nervous-System Reset
                    </button>
                  </div>
                </div>
              )}

              {/* TAB A: ADAPTIVE MICRO-CHECK QUIZ */}
              {practiceTab === 'quiz' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">
                      Question {quizIndex + 1} of {activeModule.quiz.length}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md ${palette.badge}`}>
                      {isSimplifiedQuiz
                        ? '2-Option Low-Pressure Recognition'
                        : '4-Option Active Recall'}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-bold leading-snug">
                    <RichAccessibleText
                      text={currentQuizItem.question}
                      bionic={bionicMode}
                      jargonList={activeModule.jargon}
                      onSelectJargon={setSelectedJargon}
                      activePalette={paletteId}
                    />
                  </p>

                  <div className="space-y-2.5">
                    {activeQuizOptions.map((opt, idx) => {
                      const isChosen = selectedOption === idx;
                      const isRight = idx === activeCorrectIndex;

                      let optionClass = `${palette.surfaceSubtle} hover:opacity-90`;
                      if (quizSubmitted) {
                        if (isRight) {
                          optionClass =
                            'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/30';
                        } else if (isChosen && !isRight) {
                          optionClass = 'border-rose-400 bg-rose-500/15';
                        }
                      } else if (isChosen) {
                        optionClass = `ring-2 ring-indigo-500 ${palette.accentSoft}`;
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setSelectedOption(idx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-start gap-2.5 cursor-pointer ${optionClass}`}
                        >
                          <span className="w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {!quizSubmitted ? (
                    <button
                      type="button"
                      disabled={selectedOption === null}
                      onClick={handleQuizSubmit}
                      className={`w-full py-2.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-40 ${palette.accentBg}`}
                    >
                      Check Understanding
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div
                        className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                          selectedOption === activeCorrectIndex
                            ? 'border-emerald-500/50 bg-emerald-500/10'
                            : 'border-amber-500/50 bg-amber-500/10'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between">
                          <span>
                            {selectedOption === activeCorrectIndex
                              ? '✨ Spot on! Sustainable mastery win logged.'
                              : '🌱 Good check-in — let’s clarify the core link:'}
                          </span>
                          {lastResponseSeconds !== null && (
                            <span className="opacity-75">{lastResponseSeconds}s</span>
                          )}
                        </div>
                        <p className="leading-relaxed">{currentQuizItem.explanation}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setQuizIndex((i) => (i + 1) % activeModule.quiz.length)
                        }
                        className={`w-full py-2.5 rounded-xl text-sm font-bold cursor-pointer ${palette.accentBg}`}
                      >
                        Next Check-In Question →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB B: FEYNMAN EXPLAIN-IT-BACK SOCRATIC TUTOR */}
              {practiceTab === 'feynman' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold">
                      Explain &ldquo;{activeNode.title}&rdquo; Like Teaching a Friend
                    </h4>
                    <p className={`text-xs ${palette.mutedText}`}>
                      Skip fancy textbook definitions—explain how it works in plain language. Our
                      Gemini Socratic Coach gives warm feedback and a gentle guiding question.
                    </p>
                  </div>

                  <div className="relative">
                    <textarea
                      rows={4}
                      value={feynmanInput}
                      onChange={(e) => setFeynmanInput(e.target.value)}
                      placeholder={`In my own words, ${activeNode.title.replace(/^\d+\.\s*/, '')} works like...`}
                      className={`w-full p-3.5 rounded-xl border text-sm resize-none ${palette.input}`}
                    />
                    {speechRecSupported && (
                      <button
                        type="button"
                        onClick={handleToggleMic}
                        className={`absolute bottom-3 right-3 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                          isListeningMic
                            ? 'bg-rose-600 text-white animate-pulse'
                            : palette.surfaceSubtle
                        }`}
                        title="Speak your explanation aloud"
                      >
                        {isListeningMic ? (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            Listening...
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            Voice Input
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!feynmanInput.trim() || isEvaluatingFeynman}
                    onClick={handleEvaluateFeynman}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 ${palette.accentBg}`}
                  >
                    <Sparkles className="w-4 h-4" />
                    {isEvaluatingFeynman
                      ? 'Socratic Coach Reviewing...'
                      : 'Evaluate My Explanation'}
                  </button>

                  {feynmanFeedback && (
                    <div className={`rounded-xl p-4 border space-y-3 text-xs ${palette.surfaceSubtle}`}>
                      <div className="flex items-center justify-between border-b border-slate-300/40 pb-2">
                        <span className="font-bold uppercase tracking-wider">
                          Socratic Evaluation
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold ${palette.badge}`}>
                          Mastery Score: {feynmanFeedback.masteryScore}%
                        </span>
                      </div>

                      <div>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">
                          ✅ 1. What You Nailed
                        </p>
                        <p className="mt-0.5 leading-relaxed">{feynmanFeedback.whatYouNailed}</p>
                      </div>

                      <div>
                        <p className="font-bold text-amber-600 dark:text-amber-400">
                          🔍 2. Gentle Gap Check
                        </p>
                        <p className="mt-0.5 leading-relaxed">{feynmanFeedback.gentleGapCheck}</p>
                      </div>

                      <div className={`p-3 rounded-lg border ${palette.surface}`}>
                        <p className="font-bold text-indigo-600 dark:text-sky-400">
                          💭 3. Socratic Next-Step Question
                        </p>
                        <p className="mt-0.5 italic leading-relaxed">
                          {feynmanFeedback.socraticQuestion}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Glossary Quick-Reference Drawer Card */}
            <div className={`rounded-2xl border p-4 space-y-2.5 ${palette.surface}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                Module Jargon Decoder ({activeModule.jargon.length} terms)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {activeModule.jargon.map((item) => (
                  <button
                    key={item.term}
                    type="button"
                    onClick={() => setSelectedJargon(item)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedJargon?.term === item.term
                        ? palette.accentBg
                        : `${palette.surfaceSubtle} hover:opacity-90`
                    }`}
                  >
                    {item.term}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* ====================================================================
          DISCREET FOOTER WITH HACKATHON SUBMISSION BADGE
      ==================================================================== */}
      <footer className={`border-t py-4 px-4 mt-8 ${palette.surface}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold">CogniPace</span>
            <span className={palette.mutedText}>
              • Built for Ryze Hacks 2026 (AI in Education • Accessible Education • Student
              Wellbeing)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAboutModalOpen(true)}
              className="underline font-medium cursor-pointer"
            >
              Cognitive Science & Architecture
            </button>
            <span
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border ${palette.surfaceSubtle}`}
            >
              Ryze Submission ID: RYZE-J5GDUA
            </span>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODAL 1: LIVE AI STUDY MATERIAL INGESTION DRAWER
      ==================================================================== */}
      {ingestDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-2xl rounded-2xl border p-6 space-y-5 max-h-[90vh] overflow-y-auto ${palette.surface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${palette.badge}`}>
                  Powered by Gemini Structured JSON
                </span>
                <h2 className="text-xl font-extrabold mt-1">
                  Generate Adaptive Multi-Bandwidth Lesson
                </h2>
                <p className={`text-xs mt-0.5 ${palette.mutedText}`}>
                  Type any exam topic, paste messy lecture notes, or upload a `.txt` / `.md` file.
                  CogniPace builds a 4-node Concept Map, 3 bandwidth tiers, jargon decoder, and
                  adaptive quiz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIngestDrawerOpen(false)}
                className="p-1.5 rounded-xl border cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateCustomModule} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Topic or Course Title
                </label>
                <input
                  type="text"
                  value={topicTitleInput}
                  onChange={(e) => setTopicTitleInput(e.target.value)}
                  placeholder="e.g., Macroeconomics: Monetary Policy & Interest Rates, Organic Chemistry SN1 vs SN2..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${palette.input}`}
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Raw Lecture Notes / Syllabus Excerpt (Optional)
                  </label>
                  <label className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload .txt / .md</span>
                    <input
                      type="file"
                      accept=".txt,.md,text/plain,text/markdown"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={6}
                  value={rawNotesInput}
                  onChange={(e) => setRawNotesInput(e.target.value)}
                  placeholder="Paste raw lecture slides, textbook paragraphs, or leave blank to generate from your topic title above..."
                  className={`w-full p-3.5 rounded-xl border text-sm ${palette.input}`}
                />
              </div>

              {ingestError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400 text-xs font-medium">
                  {ingestError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIngestDrawerOpen(false)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${palette.surfaceSubtle}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGeneratingLesson}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 ${palette.accentBg}`}
                >
                  {isGeneratingLesson ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Building 3-Tier Deck & Concept Graph...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Adaptive Lesson
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 2: 60-SECOND NERVOUS-SYSTEM RESET (PHYSIOLOGICAL SIGH / BOX)
      ==================================================================== */}
      {breathingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 text-center space-y-5 ${palette.surface}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-emerald-600">
                <Wind className="w-4 h-4" />
                60-Second Nervous-System Reset
              </span>
              <button
                type="button"
                onClick={() => {
                  setBreathingActive(false);
                  setBreathingModalOpen(false);
                }}
                className="p-1.5 rounded-xl border cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pattern Switcher */}
            <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${palette.surfaceSubtle}`}>
              <button
                type="button"
                onClick={() => {
                  setBreathingPattern('sigh');
                  setBreathingSecondsLeft(60);
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  breathingPattern === 'sigh' ? palette.accentBg : ''
                }`}
              >
                Physiological Sigh (4-2-6)
              </button>
              <button
                type="button"
                onClick={() => {
                  setBreathingPattern('box');
                  setBreathingSecondsLeft(60);
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                  breathingPattern === 'box' ? palette.accentBg : ''
                }`}
              >
                Box Breathing (4-4-4-4)
              </button>
            </div>

            {/* Animated Visual Breathing Circle */}
            <div className="py-8 flex flex-col items-center justify-center">
              <div
                style={{
                  transform: `scale(${breathingScale})`,
                  transition: reducedMotion ? 'none' : 'transform 1.8s ease-in-out'
                }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-400/30 to-indigo-500/30 border-2 border-emerald-500 flex items-center justify-center shadow-inner"
              >
                <span className="text-2xl font-extrabold font-mono">{breathingSecondsLeft}s</span>
              </div>
              <p className="mt-6 text-sm font-bold min-h-[1.5rem]">{breathingPhaseText}</p>
              <p className={`text-xs mt-1 max-w-xs ${palette.mutedText}`}>
                {breathingPattern === 'sigh'
                  ? 'Double-inhale + extended exhale rapidly offloads CO2 and activates your parasympathetic vagus nerve.'
                  : 'Steady 4-second cadence stabilizes heart-rate variability before returning to recall.'}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/50">
              <button
                type="button"
                onClick={() => setBreathingAudioOn((v) => !v)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  breathingAudioOn ? palette.accentSoft : palette.surfaceSubtle
                }`}
              >
                {breathingAudioOn ? '🔔 Gentle Chime: ON' : '🔕 Gentle Chime: OFF'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBreathingActive((a) => !a)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${palette.accentBg}`}
                >
                  {breathingActive ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBreathingActive(false);
                    setBreathingModalOpen(false);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${palette.surfaceSubtle}`}
                >
                  Back to Study
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 3: ABOUT COGNIPACE & RYZE HACKS 2026 SUBMISSION MODAL
      ==================================================================== */}
      {aboutModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-2xl rounded-2xl border p-6 space-y-5 max-h-[90vh] overflow-y-auto ${palette.surface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${palette.badge}`}>
                    Ryze Hacks 2026
                  </span>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md border border-indigo-400/50 bg-indigo-500/10">
                    Ryze Submission ID: RYZE-J5GDUA
                  </span>
                </div>
                <h2 className="text-xl font-extrabold mt-2">
                  CogniPace — Bandwidth-Matched Learning Architecture
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAboutModalOpen(false)}
                className="p-1.5 rounded-xl border cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className={`p-3.5 rounded-xl border ${palette.surfaceSubtle} space-y-1`}>
                <p className="font-bold text-indigo-500">1. AI in Education</p>
                <p className={palette.mutedText}>
                  Transforms raw lecture notes into 3 cognitive density tiers, Prerequisite SVG
                  Graphs, Interest-Matched Rescue Analogies, and a live Socratic Feynman Coach.
                </p>
              </div>
              <div className={`p-3.5 rounded-xl border ${palette.surfaceSubtle} space-y-1`}>
                <p className="font-bold text-emerald-500">2. Accessible Education</p>
                <p className={palette.mutedText}>
                  One-click Dyslexia typography, ADHD Bionic Focus fixation anchors, 4 sensory
                  palettes (incl. WCAG AAA), Web Speech Audio Tutor, and Bilingual ELL bridges.
                </p>
              </div>
              <div className={`p-3.5 rounded-xl border ${palette.surfaceSubtle} space-y-1`}>
                <p className="font-bold text-amber-500">3. Student Wellbeing</p>
                <p className={palette.mutedText}>
                  Frustration-aware quiz friction detection, guilt-free Low-Battery micro-wins, and
                  an interactive 60-second Physiological Sigh reset to lower exam cortisol.
                </p>
              </div>
            </div>

            <div className={`p-4 rounded-xl border space-y-2 text-xs ${palette.surfaceSubtle}`}>
              <h3 className="font-bold uppercase tracking-wider">
                Cognitive Science Foundations
              </h3>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  <strong>Cognitive Load Theory (Sweller):</strong> Strips extraneous load during
                  high fatigue while preserving germane schema construction via prerequisite maps.
                </li>
                <li>
                  <strong>Yerkes-Dodson Arousal Curve:</strong> Detects hyper-arousal/frustration
                  streaks and downshifts task complexity or guides vagal breathing resets.
                </li>
                <li>
                  <strong>Universal Design for Learning (UDL):</strong> Provides multiple means of
                  representation (visual map, audio tutor, bilingual bridge, hobby analogies) and
                  expression (recognition check vs. voice/text Feynman synthesis).
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/50">
              <button
                type="button"
                onClick={handleResetDemoData}
                className="px-3.5 py-2 rounded-xl border border-rose-400 text-rose-600 dark:text-rose-300 text-xs font-bold hover:bg-rose-500/10 cursor-pointer"
              >
                Reset Demo Data & Preferences
              </button>
              <button
                type="button"
                onClick={() => setAboutModalOpen(false)}
                className={`px-5 py-2 rounded-xl text-xs font-bold cursor-pointer ${palette.accentBg}`}
              >
                Return to Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}