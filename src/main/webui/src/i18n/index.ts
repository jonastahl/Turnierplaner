import en from "./en.json"
import de from "./de.json"
import { createI18n } from "vue-i18n"
import { setLocale } from "yup"

const messages = { en, de }

export type MessageSchema = (typeof messages)["de"]
export type AvailableLocales = keyof typeof messages
const i18n = createI18n<[MessageSchema], AvailableLocales>({
	locale: "de",
	fallbackLocale: "en",
	warnHtmlMessage: false,
	missingWarn: true,
	fallbackWarn: false,
	messages,
	legacy: false,
})

setLocale({
	// use constant translation keys for messages without values
	mixed: {
		default: "field_invalid",
		required: "validation.required.general",
	},
	// use functions to generate an error object that includes the value from the schema
	string: {
		min: "validation.string.too_short",
		max: "validation.string.too_long",
	},
})

declare module "vue-i18n" {
	// eslint-disable-next-line @typescript-eslint/no-empty-object-type
	export interface DefineLocaleMessage extends MessageSchema {}
}

export type TranslateFunction = typeof i18n.global.t
export default i18n
