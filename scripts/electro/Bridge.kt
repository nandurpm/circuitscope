@file:OptIn(ExperimentalJsExport::class)
package com.electrokit.app.domain
import kotlin.js.*

internal fun numberText(v: Double, digits: Int): String = js("(new Intl.NumberFormat('en-US',{useGrouping:false,maximumSignificantDigits:digits})).format(v === 0 ? 0 : v)")
internal fun moneyText(v: Double): String = js("(new Intl.NumberFormat('en-US',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2})).format(v)")
internal fun significant(v: Double, digits: Int): String = js("v.toPrecision(digits)")
internal fun formatRadix(input: String, base: Int): String = js("String(globalThis.electroRadix(input,base))")
@JsExport
fun calculatorSpec(id: Int): dynamic {
 val spec=Calculators.spec(id)
 return jsObject("fields" to spec.fields.map { jsObject("key" to it.key,"label" to it.label,"initial" to it.initial,"unit" to it.unit,"text" to it.text) }.toTypedArray(), "modes" to spec.modes.toTypedArray(), "formula" to spec.formula)
}
private fun jsObject(vararg pairs: Pair<String,Any?>): dynamic {
 val obj: dynamic = js("({})")
 pairs.forEach { (k,v)->obj[k]=v }
 return obj
}
private fun result(r: Calculation): dynamic = jsObject("ok" to (r is Calculation.Value),"text" to r.text,"plot" to r.plot.toTypedArray())
@JsExport
fun calculate(id: Int, keys: Array<String>, inputs: Array<String>, mode: Int): dynamic= result(Calculators.calculate(id,keys.zip(inputs).toMap(),mode))
@JsExport
fun utilities(): dynamic = WorkbenchTools.all.map { jsObject("id" to it.id,"title" to it.title,"fields" to it.fields.toTypedArray(),"formula" to it.formula,"limitation" to it.limitation) }.toTypedArray()
@JsExport
fun utility(id:String, inputs:Array<String>): dynamic = result(WorkbenchTools.evaluate(id,inputs.toList()))
@JsExport
fun unitGroups(): dynamic = UnitConversions.groups.map { (name,units)->jsObject("name" to name,"units" to units.keys.toTypedArray()) }.toTypedArray()
@JsExport
fun convert(group:String,from:String,to:String,input:String): dynamic = try {
 val v=input.trim().toDoubleOrNull() ?: error("Enter a finite decimal value.")
 result(Calculation.Value(numberText(UnitConversions.convert(group,from,to,v),12)+" "+to))
} catch(e: Exception) { result(Calculation.Error(e.message ?: "Invalid conversion.")) }
