// Learner-facing scenarios use ideal component values unless otherwise stated.
// Tolerances are relative (0.03 = 3%). Choices are compared to their exact labels.
const questions = [];

function section(slug, category, rows) {
  rows.forEach(([difficulty, question, answer, unit, hint, explanation], index) => {
    const choices = Array.isArray(unit) ? unit : null;
    questions.push(Object.freeze({
      id: `${slug}-${String(index + 1).padStart(3, '0')}`, category, difficulty, question, answer,
      unit: choices ? '' : unit, acceptedTolerance: choices ? 0 : 0.03, hint, explanation,
      ...(choices ? { choices: Object.freeze(choices) } : {})
    }));
  });
}

const B = 'beginner', I = 'intermediate';

section('ohms-law', 'Ohm’s Law', [
  [B,'A 12 V supply drives a 1 kΩ resistor. What current flows in mA?',12,'mA','Use I = V/R.','12 ÷ 1000 = 0.012 A = 12 mA.'],
  [B,'A 330 Ω resistor carries 20 mA. What voltage is across it?',6.6,'V','Convert mA to A before multiplying.','V = IR = 0.020 × 330 = 6.6 V.'],
  [B,'A load draws 75 mA at 9 V. What resistance would an ideal resistor have at this operating point?',120,'Ω','Find the ratio of voltage to current.','R = 9 ÷ 0.075 = 120 Ω.'],
  [I,'For an ideal resistor at fixed temperature, what happens to current if its voltage is doubled?','It doubles',['It halves','It doubles','It stays constant'],'Its resistance does not change.','I = V/R, so doubling V at fixed R doubles current.'],
  [I,'A sensor test needs 2 mA through 2.2 kΩ. What voltage must the source apply across the resistor?',4.4,'V','Multiply current and resistance in base units.','V = 0.002 × 2200 = 4.4 V.'],
  [I,'A test circuit uses 6 V. To keep steady current at or below 3 mA, what minimum ideal resistance is needed?',2,'kΩ','Calculate R at exactly the allowed current.','R = 6 ÷ 0.003 = 2000 Ω. A larger actual resistance lowers current.']
]);

section('voltage-current-power','Voltage, current, resistance, and power', [
  [B,'A 5 V USB-powered board draws 180 mA. What electrical power does it consume?',0.9,'W','Use P = VI.','5 × 0.180 = 0.90 W.'],
  [B,'A 12 V fan takes 3.6 W in steady operation. What current does it draw?',300,'mA','Divide power by voltage.','3.6 ÷ 12 = 0.30 A = 300 mA. Check startup current separately.'],
  [B,'Which quantity describes the energy transferred per unit charge?','Voltage',['Current','Resistance','Voltage'],'One volt is one joule per coulomb.','Voltage is the electrical potential difference, measured as energy per unit charge.'],
  [I,'A 5 V converter delivers 0.80 A. If it is 80% efficient, what input power is required?',5,'W','Input power is output power divided by efficiency.','Output is 5 × 0.80 = 4 W; input is 4 ÷ 0.80 = 5 W.'],
  [I,'Three independent 5 V modules draw 40 mA, 65 mA and 95 mA. What is the combined power?',1,'W','Add the currents, then use P = VI.','Total current is 200 mA; 5 × 0.2 = 1 W.'],
  [I,'An ideal 12 V source powers an 8 Ω resistor. How much power is dissipated?',18,'W','Substitute I = V/R into P = VI.','P = V²/R = 144 ÷ 8 = 18 W. This needs a rated high-power resistor and thermal design.']
]);

section('resistor-networks','Series and parallel resistors', [
  [B,'What is the total resistance of 220 Ω and 470 Ω in series?',690,'Ω','Series resistances add.','220 + 470 = 690 Ω.'],
  [B,'What is the equivalent resistance of two 1 kΩ resistors in parallel?',500,'Ω','Two identical parallel resistors give half the value.','1000 ÷ 2 = 500 Ω.'],
  [B,'Compared with the smallest branch resistor, what is the equivalent resistance of resistors connected in parallel?','Lower',['Higher','Equal','Lower'],'Adding a parallel path increases conductance.','Positive parallel conductances add, so equivalent resistance is below the smallest branch resistance.'],
  [I,'A 100 Ω resistor is in series with two 300 Ω resistors in parallel. What does the whole network measure?',250,'Ω','Reduce the parallel pair first.','300 ∥ 300 = 150 Ω, then 150 + 100 = 250 Ω.'],
  [I,'What is the equivalent resistance of 6 kΩ in parallel with 3 kΩ?',2,'kΩ','Use R₁R₂/(R₁+R₂).','6 × 3 ÷ (6 + 3) = 2 kΩ.'],
  [I,'Two series resistors total 3.3 kΩ. One is 1.2 kΩ. What is the other ideal value?',2.1,'kΩ','Subtract the known series resistance.','3.3 − 1.2 = 2.1 kΩ.']
]);

section('voltage-divider','Voltage dividers', [
  [B,'A 10 V divider has 10 kΩ on top and 10 kΩ to ground. What is the unloaded output?',5,'V','Equal resistors divide the voltage in half.','10 × 10/(10 + 10) = 5 V.'],
  [B,'A 12 V divider has 8 kΩ on top and 4 kΩ to ground. What is its unloaded output?',4,'V','Use the lower resistor divided by the total.','12 × 4/(8 + 4) = 4 V.'],
  [B,'Which way does a divider’s output usually move when a resistor load is connected from its output to ground?','It falls',['It rises','It falls','It always stays the same'],'The load is in parallel with the lower resistor.','The lower leg’s effective resistance decreases, pulling the output voltage down.'],
  [I,'A 9 V divider uses two 10 kΩ resistors. A 10 kΩ load spans the lower resistor. What is the loaded output?',3,'V','Calculate the loaded lower leg first.','10 kΩ ∥ 10 kΩ = 5 kΩ; 9 × 5/(10 + 5) = 3 V.'],
  [I,'An unloaded 12 V divider must produce 3 V with a 2 kΩ lower resistor. What ideal upper resistance is required?',6,'kΩ','The lower resistor must be one-fourth of the total.','Total resistance is 8 kΩ; 8 − 2 = 6 kΩ is the upper resistor.'],
  [I,'An unloaded divider uses 10 kΩ on top and 20 kΩ to ground across 9 V. What current flows through both resistors?',0.3,'mA','Use the total series resistance.','9 ÷ 30,000 = 0.0003 A = 0.30 mA.']
]);

section('led-resistor','LED resistor calculations', [
  [B,'A red LED drops 2.0 V at the target current. On 5 V, what is the ideal series resistor for 10 mA?',300,'Ω','Subtract LED forward voltage from the supply voltage.','(5 − 2) ÷ 0.010 = 300 Ω. For no more than 10 mA in the ideal model, E12 330 Ω works; verify the actual LED forward voltage.'],
  [B,'A 9 V battery drives a 2.1 V LED through 680 Ω. What current is estimated?',10.15,'mA','The resistor sees 9 − 2.1 V.','6.9 ÷ 680 ≈ 10.15 mA. A 750 Ω E24 part would bring the nominal current below 10 mA if required.'],
  [B,'Why does a simple 5 V indicator LED usually need a series resistor?','To limit current',['To limit current','To multiply voltage','To store charge'],'An LED’s current can rise steeply past its forward voltage.','The resistor limits and stabilizes LED current. Verify maximum LED current and the supply range.'],
  [I,'A 12 V supply drives two 2 V LEDs in series at no more than 15 mA nominal. Which of these E12 resistors is the smallest suitable value?','560 Ω',['470 Ω','560 Ω','680 Ω'],'Find (12 − 4)/0.015, then round upward.','The ideal minimum is 533 Ω; 560 Ω gives about 14.3 mA at the nominal voltages.'],
  [I,'A 3.3 V output drives an LED dropping 2.1 V through 240 Ω. Estimate the LED current.',5,'mA','Use the voltage across the series resistor.','1.2 ÷ 240 = 0.005 A = 5 mA. Check the GPIO current rating and actual loaded output voltage.'],
  [I,'Parallel indicator LEDs have separate strings. Which wiring is preferable?','One series resistor per LED branch',['One series resistor per LED branch','One shared resistor and no branch resistors','No resistor in any branch'],'Individual LEDs can have different forward voltages.','Separate branch resistors reduce current imbalance. Use a suitable resistor for each LED’s voltage and current.']
]);

section('e-series','E-series resistor selection', [
  [B,'You need at least 3 kΩ. Which listed E12 value is the smallest that meets the nominal minimum?','3.3 kΩ',['2.7 kΩ','3.3 kΩ','3.9 kΩ'],'Do not round below a minimum.','The next E12 value above 3.0 kΩ is 3.3 kΩ. Check minimum actual resistance if tolerance matters.'],
  [B,'Which listed E12 value is nominally closest to 490 Ω?','470 Ω',['390 Ω','470 Ω','560 Ω'],'Compare the absolute differences.','470 Ω differs by 20 Ω, closer than 390 Ω or 560 Ω.'],
  [B,'Which is a standard E12 nominal value in the 10–100 Ω decade?','56 Ω',['53 Ω','56 Ω','59 Ω'],'The E12 5.6 value repeats in each decade.','5.6, 56, 560 and 5600 are the same preferred value scaled by powers of ten.'],
  [I,'Which is the smallest listed E24 resistor whose actual resistance is guaranteed to be at least 820 Ω at ±5% tolerance?','910 Ω',['820 Ω','910 Ω','1 kΩ'],'Compute the minimum actual resistance at 95% of nominal.','820 × 0.95 = 779 Ω, which is too low. For 910 Ω the minimum is 864.5 Ω, so a 1 kΩ resistor is not needed.'],
  [I,'What is the minimum actual resistance of a 4.7 kΩ ±5% part?',4.465,'kΩ','Multiply by 0.95.','4.7 × 0.95 = 4.465 kΩ. Temperature and ageing are separate specifications.'],
  [I,'What is the maximum actual resistance of an 82 kΩ ±1% part at its stated tolerance?',82.82,'kΩ','Add 1% of 82 kΩ.','82 × 1.01 = 82.82 kΩ.']
]);

section('battery-runtime','Battery runtime', [
  [B,'A 2000 mAh battery supplies a steady 250 mA. What is its ideal runtime?',8,'hours','Divide capacity by current.','2000 ÷ 250 = 8 hours ideally; cutoff, temperature and discharge rate affect the real result.'],
  [B,'A logger runs for 5 hours at 120 mA. How much nominal charge does it use?',600,'mAh','Multiply average current by time.','120 × 5 = 600 mAh.'],
  [B,'Two identical 2500 mAh cells in series form a nominal battery. What is its pack capacity in mAh?',2500,'mAh','Series increases voltage, not ampere-hours.','The same current flows through each cell, so the nominal pack capacity remains 2500 mAh. Use a properly designed pack.'],
  [I,'A logger draws 100 mA for 1 minute and 10 mA for the next 9 minutes. What is its cycle-average current?',19,'mA','Weight each current by its time.','(100 × 1 + 10 × 9) ÷ 10 = 19 mA.'],
  [I,'A 3000 mAh battery has 80% usable capacity for this load. At 200 mA, estimate runtime.',12,'hours','Use only the available portion of capacity.','3000 × 0.80 ÷ 200 = 12 hours.'],
  [I,'A 9 V battery drops sharply in voltage when a motor starts. Which specification should be checked first?','Allowed discharge current',['Paint colour','Allowed discharge current','Number of battery terminals'],'Startup current can exceed the battery’s ability to supply it.','Check the battery’s permitted discharge current and voltage sag, along with the motor’s startup current.']
]);

section('resistor-power','Power dissipation and resistor wattage', [
  [B,'A 100 Ω resistor carries 25 mA. What power does it dissipate?',62.5,'mW','Use P = I²R with current in amperes.','0.025² × 100 = 0.0625 W = 62.5 mW.'],
  [B,'A resistor has 10 V across it and dissipates 0.20 W. What current flows?',20,'mA','Divide power by voltage.','0.20 ÷ 10 = 0.02 A = 20 mA.'],
  [B,'A resistor dissipates 0.18 W continuously. Which listed rating meets a design requirement of at least twice that dissipation?','0.5 W',['0.125 W','0.25 W','0.5 W'],'Double 0.18 W before choosing.','At least 0.36 W is required by this rule, so select 0.5 W and verify datasheet derating and mounting.'],
  [I,'A 220 Ω resistor has 12 V across it. Calculate its dissipation.',0.655,'W','Use P = V²/R.','144 ÷ 220 ≈ 0.655 W. A 2 W part is a reasonable starting point if designing for at least 2× margin; verify temperature derating.'],
  [I,'A 1 kΩ resistor is rated 0.25 W, but this design limits operation to half that rating. What maximum steady voltage is allowed by power alone?',11.18,'V','Solve V = √(P × R).','√(0.125 × 1000) ≈ 11.18 V. Check the resistor’s separate working-voltage limit.'],
  [I,'Two identical 100 Ω resistors in parallel share 8 V. How much power does each resistor dissipate?',0.64,'W','Each branch sees the full 8 V.','Each dissipates 8² ÷ 100 = 0.64 W. Select each resistor with adequate margin and ventilation.']
]);

section('rc-timing','Capacitors and RC timing', [
  [B,'A 10 kΩ resistor charges a 100 µF capacitor. What is the ideal RC time constant?',1,'s','Convert µF to farads before multiplying.','10,000 × 0.000100 = 1 s.'],
  [B,'An initially uncharged capacitor charges toward 10 V. After one ideal time constant, what voltage is across it?',6.32,'V','At one time constant it reaches about 63.2% of the final value.','10 × (1 − e⁻¹) ≈ 6.32 V.'],
  [B,'What happens to an RC time constant if capacitance doubles while resistance is fixed?','It doubles',['It halves','It doubles','It becomes four times larger'],'The time constant is the product RC.','Doubling C doubles RC.'],
  [I,'An ideal 5 V capacitor discharges to ground through a resistor. What voltage remains after one time constant?',1.84,'V','About 36.8% of the starting voltage remains.','5 × e⁻¹ ≈ 1.84 V.'],
  [I,'What is the approximate cutoff frequency of an ideal 10 kΩ, 100 nF first-order low-pass filter?',159.15,'Hz','Use f = 1/(2πRC).','RC = 0.001 s; 1/(2π × 0.001) ≈ 159 Hz.'],
  [I,'A 47 µF capacitor charges through 100 kΩ. Approximately how long does charging to about 99.3% take?',23.5,'s','About five time constants are needed.','RC = 4.7 s, so 5RC = 23.5 s. Leakage and component tolerances may affect practical timing.']
]);

section('frequency','Frequency, period, and angular frequency', [
  [B,'What is the period of a 50 Hz sine wave?',20,'ms','Period is the reciprocal of frequency.','1 ÷ 50 = 0.020 s = 20 ms.'],
  [B,'A clock completes one cycle every 0.25 ms. What is its frequency?',4,'kHz','Convert the period to seconds before taking its reciprocal.','1 ÷ 0.00025 = 4000 Hz = 4 kHz.'],
  [B,'What happens to period if frequency triples?','It becomes one-third',['It triples','It becomes one-third','It stays constant'],'T = 1/f.','Frequency and period are reciprocals.'],
  [I,'What is the angular frequency of a 60 Hz signal?',376.99,'rad/s','Each cycle corresponds to 2π radians.','ω = 2π × 60 ≈ 377 rad/s.'],
  [I,'A square wave has a high time of 2 ms in every 8 ms cycle. What is the duty cycle?',25,'%','Divide high time by period and multiply by 100.','2 ÷ 8 × 100 = 25%.'],
  [I,'An oscillator completes 240 cycles in 4 ms. What frequency does that represent?',60,'kHz','Divide cycles by elapsed seconds.','240 ÷ 0.004 = 60,000 Hz = 60 kHz.']
]);

section('ac-power','AC power and power factor', [
  [B,'A simulated single-phase AC load has 24 V RMS and 2 A RMS. What is its apparent power?',48,'VA','Multiply RMS voltage and RMS current.','S = 24 × 2 = 48 VA.'],
  [B,'A load draws 100 VA at a power factor of 0.8. What real power does it use?',80,'W','Multiply apparent power by power factor.','P = 100 × 0.8 = 80 W.'],
  [B,'For an ideal purely resistive AC load, what is the power factor?','Unity',['Zero','Unity','Always 0.5'],'Voltage and current are in phase.','With zero phase shift in a purely resistive load, real power equals apparent power.'],
  [I,'A sinusoidal load uses 60 W and has 100 VA apparent power. What is the magnitude of reactive power?',80,'var','Use Q = √(S² − P²).','√(100² − 60²) = 80 var. This power triangle assumes sinusoidal voltage and current.'],
  [I,'A 24 V RMS sinusoidal source powers a 72 W load at power factor 0.75. What RMS current is drawn?',4,'A','Use I = P/(V × PF).','72 ÷ (24 × 0.75) = 4 A.'],
  [I,'An AC load uses 120 W of real power and draws 150 VA. What is its power factor as a percentage?',80,'%','Divide real power by apparent power.','120 ÷ 150 = 0.80, or 80%.']
]);

section('diodes','Basic diode calculations', [
  [B,'A 5 V source feeds a silicon diode with assumed 0.7 V drop and a resistor in series. What voltage is left across the resistor?',4.3,'V','Subtract the assumed diode drop.','5 − 0.7 = 4.3 V. A diode’s real forward voltage depends on current and temperature.'],
  [B,'In normal forward conduction for a rectifier diode, which terminal is at the higher potential?','Anode',['Anode','Cathode','Both must have identical voltage'],'Conventional forward current enters the anode.','For forward conduction, anode voltage is above cathode voltage.'],
  [B,'A low-voltage diode has 0.3 V across it at 50 mA forward current. How much power does it dissipate?',15,'mW','Use P = VI.','0.3 × 0.050 = 0.015 W = 15 mW.'],
  [I,'A bridge rectifier has two conducting diodes at 0.7 V each. Ignoring ripple and loading, what peak reaches the output from a 10 V peak input?',8.6,'V','Subtract two forward drops.','10 − 2 × 0.7 = 8.6 V in the constant-drop approximation.'],
  [I,'A 9.1 V ideal supply feeds a 5.1 V Zener shunt through 400 Ω. With no external load, how much current flows through the Zener?',10,'mA','The resistor sees 9.1 − 5.1 V.','4 ÷ 400 = 0.010 A. In a real design check the Zener operating current and dissipation.'],
  [I,'What is a key datasheet limit when choosing a diode that must block reverse voltage repeatedly?','Repetitive peak reverse voltage',['Repetitive peak reverse voltage','Only forward current at room temperature','Diode body colour'],'Look for a voltage rating in the reverse direction.','VRRM is the repetitive peak reverse voltage. Allow margin for transients and check other ratings separately.']
]);

section('transistors','Basic transistor concepts', [
  [B,'In a typical low-side NPN switch, which terminal connects to ground?','Emitter',['Base','Collector','Emitter'],'The load connects to the collector side.','The emitter is at ground; the base is driven through a current-limiting resistor and the collector sinks load current.'],
  [B,'What is the control terminal of a MOSFET?','Gate',['Gate','Drain','Source'],'Its voltage is specified relative to the source.','The gate-to-source voltage controls the MOSFET; the gate draws transient charging current when switching.'],
  [B,'A BJT in active operation has 1 mA base current and 50 mA collector current. What is the current gain?',50,'','Divide collector current by base current.','DC current gain β = IC/IB = 50 ÷ 1 = 50. It varies across current, temperature and parts.'],
  [I,'An NPN switch must sink 40 mA. Using a forced beta of 10, what base current should the driver supply?',4,'mA','Divide collector current by forced beta.','40 ÷ 10 = 4 mA. Verify a datasheet saturation point and driver current capability.'],
  [I,'A logic output reaches 3.3 V, and the saturated BJT base-emitter drop is estimated at 0.8 V. What ideal series resistance gives 2.5 mA?',1,'kΩ','The resistor has 2.5 V across it.','(3.3 − 0.8) ÷ 0.0025 = 1000 Ω. Check output voltage under load.'],
  [I,'For a MOSFET driven by 3.3 V logic, what best shows whether it can switch a load efficiently?','On-resistance specified near the actual gate drive',['Only the largest drain-voltage rating','Gate threshold voltage by itself','On-resistance specified near the actual gate drive'],'Threshold is measured at a small test current.','Use specified RDS(on) at an applicable VGS and check power dissipation. Threshold does not guarantee a fully enhanced channel.']
]);

section('op-amps','Op-amp gain calculations', [
  [B,'An inverting amplifier has a 10 kΩ input resistor and 47 kΩ feedback resistor. What is the signed ideal voltage gain?',-4.7,'','Apply −Rf/Rin.','−47 ÷ 10 = −4.7. The minus sign means output polarity is inverted about the reference.'],
  [B,'A non-inverting ideal op-amp uses 10 kΩ to ground and 40 kΩ feedback. What is its voltage gain?',5,'','Use 1 + Rf/Rg.','1 + 40 ÷ 10 = 5.'],
  [B,'What is the ideal closed-loop voltage gain of a follower?','One',['Zero','One','Infinite'],'The output is directly fed back to the inverting input.','A voltage follower tracks its input, so ideal closed-loop gain is 1.'],
  [I,'An inverting amplifier has gain −3 on suitable dual supplies. What output does a +0.25 V input produce ideally?',-0.75,'V','Multiply by the signed gain.','−3 × 0.25 = −0.75 V, assuming valid input and output ranges.'],
  [I,'For a gain of +11, a non-inverting amplifier has 2.2 kΩ from the inverting node to ground. What feedback resistance is needed?',22,'kΩ','The feedback-to-ground resistance ratio must be 10.','Rf = (11 − 1) × 2.2 = 22 kΩ.'],
  [I,'An amplifier powered from 0 V and 5 V is asked to deliver +8 V. What should you expect?','Output clips below or near the positive rail',['Output reaches 8 V normally','Output clips below or near the positive rail','Gain doubles automatically'],'An ordinary amplifier cannot exceed its supply rails.','The output saturates near the upper limit; exact swing depends on load and the amplifier datasheet.']
]);

section('kirchhoff','Kirchhoff’s voltage and current laws', [
  [B,'At a junction, 9 mA enters and 4 mA leaves through one branch. What current leaves through the other branch?',5,'mA','Total entering current equals total leaving current.','9 − 4 = 5 mA.'],
  [B,'A loop has a 12 V source and two series resistors. One drops 7 V. How much does the other drop?',5,'V','The drops total the source voltage.','12 − 7 = 5 V.'],
  [B,'Around a closed DC loop, what does Kirchhoff’s voltage law say about the algebraic sum of voltage changes?','It is zero',['It equals the smallest drop','It is zero','It depends on the number of resistors'],'Include the source rise as well as each drop.','A full loop returns to the starting potential, so signed changes sum to zero.'],
  [I,'A branch junction receives 3 mA and 8 mA; one outlet carries 6 mA. What must the second outlet carry?',5,'mA','Add the two incoming currents.','3 + 8 − 6 = 5 mA out.'],
  [I,'A 9 V source and an opposing 3 V source drive 300 Ω in one DC loop. What is the current magnitude?',20,'mA','Opposing source voltages subtract.','Net voltage 9 − 3 = 6 V; 6 ÷ 300 = 0.02 A = 20 mA.'],
  [I,'Two resistors of 1 kΩ and 2 kΩ are in parallel on 6 V. What current returns to the source?',9,'mA','Calculate and add both branch currents.','Branch currents are 6 mA and 3 mA, totaling 9 mA.']
]);

section('safety','Basic circuit safety', [
  [B,'What is a suitable supply for a first breadboard LED experiment?','An isolated low-voltage battery',['An isolated low-voltage battery','A household mains outlet','A broken power adaptor with exposed wiring'],'Keep beginners away from mains and exposed high voltage.','A small low-voltage battery and the right series resistor provide an accessible starting point. Never put mains on a breadboard.'],
  [B,'What should you do before changing breadboard wiring?','Disconnect power',['Disconnect power','Short the supply terminals','Increase the output current limit'],'Avoid accidental shorts while moving jumpers.','Switch off and disconnect the supply before changing connections.'],
  [B,'A polarized electrolytic capacitor is installed backwards. What is a risk?','Overheating or venting',['Guaranteed longer life','Overheating or venting','A predictable increase in capacitance'],'Its polarity marking matters.','Reverse voltage can damage the capacitor. Disconnect power and use a correctly oriented replacement if it was stressed.'],
  [I,'A small low-voltage circuit can draw up to 120 mA in normal operation. What protects it during first power-up while checking for shorts?','A conservative current limit on a bench supply',['Bridging the fuse','A conservative current limit on a bench supply','Setting maximum voltage and current'],'Limit the current available if there is a fault.','Use an appropriate current limit and verify voltage and polarity. Raise the limit only within the circuit’s established requirements.'],
  [I,'A homemade board contains a large capacitor. What must be verified before handling its terminals?','Stored voltage has safely fallen to a harmless level',['The LED is off','The switch label says OFF','Stored voltage has safely fallen to a harmless level'],'Stored energy can remain after power is disconnected.','Isolate power and follow a safe, rated discharge and verification procedure. Never short a charged capacitor with a tool.'],
  [I,'A lithium battery pack is swollen. What is the appropriate response?','Stop using or charging it and follow local disposal guidance',['Puncture the pouch','Continue at low charge current','Stop using or charging it and follow local disposal guidance'],'Swelling is a sign of battery damage.','Avoid puncturing, compressing or recharging a swollen pack. Follow local battery safety and disposal instructions.']
]);

section('multimeter','Multimeter usage and measurement safety', [
  [B,'To measure an isolated AA battery’s voltage, how should a typical multimeter be connected?','DC volts, across the battery, with the leads in COM and V',['DC volts, across the battery, with the leads in COM and V','Current mode directly across the battery','Resistance mode directly across the battery'],'Voltage is measured in parallel.','Use the DC-voltage function, black in COM and red in the voltage jack. Current mode across a battery can short it.'],
  [B,'A digital meter reads −1.5 V across a healthy isolated AA cell. What is the usual interpretation?','The red probe is at the lower potential',['The red probe is at the lower potential','The battery has zero voltage','The meter is measuring resistance'],'The meter displays red lead potential relative to black.','Swapped probes change the sign, not the voltage magnitude.'],
  [B,'When is continuity mode appropriate for checking a loose wire?','When the wire is disconnected from all sources',['While the wire is live','When the wire is disconnected from all sources','Only while charging a capacitor'],'Continuity mode supplies a small internal test signal.','Disconnect external power first. A beep means low resistance below the meter’s threshold, not a complete safety test.'],
  [I,'You measure one unpowered resistor in-circuit and read less than its marked value. What is a common cause?','Another circuit path is in parallel with it',['A meter always reads high in ohms mode','Another circuit path is in parallel with it','Voltage in the resistor has doubled'],'Parallel paths reduce effective resistance.','With power isolated and stored energy safely discharged, isolate one resistor lead if an independent measurement is needed.'],
  [I,'Before returning from a low-voltage current measurement to voltage mode, what should you check?','Move the red lead back to the voltage input and select volts',['Leave the probe in the current jack','Move the red lead back to the voltage input and select volts','Only turn the display off and back on'],'A meter’s current input is low resistance.','Check the meter function and jacks before reconnecting. A misplaced current probe can short the circuit.'],
  [I,'What can a handheld meter’s continuity beep establish about a cable?','The measured path is below the beep threshold',['Insulation is guaranteed safe','The measured path is below the beep threshold','The cable is rated for its intended mains voltage'],'A beep is based on a meter-specific resistance threshold.','Continuity is a simple connection check, not an insulation, earth-bond, or voltage-rating test.']
]);

section('unit-conversion','Unit conversions', [
  [B,'Express 1.2 kΩ in ohms.',1200,'Ω','Kilo means a factor of 1000.','1.2 × 1000 = 1200 Ω.'],
  [B,'Express 850 mV in volts.',0.85,'V','Milli means one-thousandth.','850 ÷ 1000 = 0.85 V.'],
  [B,'Express 0.47 µF in nanofarads.',470,'nF','One microfarad is 1000 nanofarads.','0.47 × 1000 = 470 nF.'],
  [I,'Express 0.0068 A in microamps.',6800,'µA','One ampere is one million microamperes.','0.0068 × 1,000,000 = 6800 µA.'],
  [I,'Express 0.15 W in milliwatts.',150,'mW','There are 1000 mW in 1 W.','0.15 × 1000 = 150 mW.'],
  [I,'Express 1.25 hours in minutes.',75,'min','An hour contains 60 minutes.','1.25 × 60 = 75 minutes.']
]);

section('troubleshooting','Practical hobby circuit troubleshooting', [
  [B,'A simple LED circuit does not light at safe low voltage. With power disconnected, what is a useful first check?','Verify LED polarity and jumper connections',['Remove the series resistor permanently','Verify LED polarity and jumper connections','Connect it to mains'],'An LED is directional, and loose jumpers can break the circuit.','Compare the wiring with the schematic and check polarity before powering again.'],
  [B,'A breadboard circuit works on one end but the far end has no power. What board feature may explain this?','The power rail is split in the middle',['The power rail is split in the middle','Every row is internally one power rail','The far end requires AC power'],'Some breadboard power rails are not continuous along their full length.','With power disconnected, verify which rail segments are joined using continuity mode.'],
  [B,'A motor controller signal uses a separate low-voltage supply. When there is no intentional isolation, what connection is often missing?','A shared signal ground',['A shared signal ground','A second unrelated PWM signal','A larger positive-supply voltage'],'The receiver needs a common voltage reference.','Connect the grounds only if the design calls for a shared reference and both supply arrangements permit it.'],
  [I,'A microcontroller resets right as a motor starts. What should you measure first in a low-voltage bench setup?','The logic supply near the controller during startup',['The LED colour','The logic supply near the controller during startup','The room’s mains wiring resistance'],'A motor can briefly demand much more current at startup.','Look for a local supply dip with suitable instrumentation, then check source capacity, wiring, grounding and decoupling.'],
  [I,'A mechanical pushbutton sometimes registers two presses. What is the most probable cause?','Contact bounce',['The supply voltage doubles each time','Contact bounce','The button permanently stores charge'],'Mechanical contacts can make and break rapidly for a short time.','Use software or hardware debounce so brief contact transitions are treated as a single press.'],
  [I,'An I²C sensor board on a short hobby harness is not detected. SDA and SCL are both stuck high even during a scan. What is the most direct next check?','Verify the controller is using the wired I²C pins',['Bridge SDA and SCL together','Increase the sensor supply above rating','Verify the controller is using the wired I²C pins'],'On a scan, correctly configured bus pins should show activity.','Compare software pin settings and actual wiring first; then check bus pull-ups, sensor address, and voltage compatibility.']
]);

export const PRACTICE_QUESTIONS = Object.freeze(questions);
