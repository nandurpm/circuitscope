const entries=[
 {id:'loaded-divider',title:'Loaded voltage divider',description:'See how connecting a load changes the output of two resistors.',keywords:'voltage divider ohm parallel load மின்னழுத்தப் பிரிப்பான் மின்தடை'},
 {id:'rc-step',title:'RC charging and discharging',description:'Explore one time constant on a virtual oscilloscope.',keywords:'capacitor capacitance RC exponential time constant oscilloscope மின்தேக்கி நேர மாறிலி'},
 {id:'half-wave-rectifier',title:'Half-wave rectifier',description:'See how one diode passes only the positive half-cycle of an AC signal.',keywords:'half wave rectification diode AC DC waveform oscilloscope அரை அலை திருத்தி டையோடு'},
 {id:'bridge-rectifier',title:'Full-wave bridge rectifier',description:'Compare AC input and rectified output on a virtual oscilloscope.',keywords:'rectifier bridge source AC DC diode oscilloscope அலைவடிவம் திருத்தி'},
 {id:'bridge-smoothing',title:'Bridge rectifier smoothing',description:'Compare raw rectifier pulses with the ripple left by a filter capacitor.',keywords:'bridge rectifier smoothing reservoir filter capacitor ripple full wave மின்தேக்கி சிற்றலை'},
 {id:'schmitt-hysteresis',title:'Schmitt trigger and hysteresis',description:'Compare a noisy signal through one threshold and through two.',keywords:'Schmitt trigger comparator hysteresis HC14 noise logic inverter Tamil ஷ்மிட் வரம்பு இரைச்சல்'},
 {id:'hall-hysteresis',title:'Hall sensor magnetic hysteresis',description:'Find out why the same magnetic field can give two detection states.',keywords:'Hall sensor Hall effect magnetic field hysteresis operate release Hall switch Tamil ஹால் விளைவு காந்தப்புலம்'},
 {id:'adc-quantization',title:'ADC quantization and resolution',description:'Change a virtual input voltage and bit depth to see the ADC code and its voltage bin.',keywords:'ADC analog digital converter quantization resolution binary LSB voltage step Tamil மின்னழுத்தம் பிட்'},
 {id:'h-bridge-logic',title:'H-bridge direction, coast and brake',description:'Set two virtual logic inputs and compare four H-bridge output states.',keywords:'H bridge H-bridge DRV8833 DC motor driver polarity direction coast brake truth table Tamil மோட்டார் திசை'},
 {id:'switch-debounce',title:'Switch bounce and debounce',description:'See why a push button may register extra transitions and how a stable-time filter removes them.',keywords:'switch button contact bounce digital input debounce logic பொத்தான் சுவிட்ச் மின்னணு'}
];
export const workbenchEntries=entries.map(e=>({...e,type:'simulation',group:'Simulations'}));
