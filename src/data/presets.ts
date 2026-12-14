import type { StudyModule } from '../types';

// Curated demo decks. Everything below works with no network and no API key.
export const PRESET_MODULES: StudyModule[] = [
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
