package com.electrokit.app.domain
fun main() {
    for(id in 1..31) {
        val spec=Calculators.spec(id)
        for(mode in spec.modes.indices) {
            val out=Calculators.calculate(id,spec.fields.associate{it.key to it.initial},mode)
            println(listOf(id,mode,out is Calculation.Value,out.text.replace("\n","\\n"),out.plot.size).joinToString("\t"))
        }
    }
}
