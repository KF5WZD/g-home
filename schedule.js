// The selection schedule: areas > groups > items. "Label*key" ties an item to a part of a drawing that color can fill.
// Item ids are built from the group key and label, and saved choices are stored under them: never reword a label once in use.
const SCHEDULE = [
 {k:'ext',name:'Exterior finishes',groups:[
  ['roof','Metal roof and drainage',['Metal roof panel profile','Roof panel color*roof','Drip edge / flashing color*drip','Gutter profile','Gutter color*gutter','Downspout color*down']],
  ['siding','Metal siding, porch and carport',['Vertical metal siding profile','Metal siding color*siding','Exterior trim color*trim','Soffit material / color','Fascia material / color*fascia','Front porch column finish*column','Front porch ceiling finish*pceil','Carport ceiling / trim finish*cport','Screened patio mesh type','Screened patio frame finish*pframe']]]},
 {k:'win',name:'Windows and exterior doors',note:'Confirm door counts, rough openings and handing before ordering.',groups:[
  ['windows','Windows',['Manufacturer / series','Window operation / style','Exterior frame color*wframe','Interior frame color*iframe','Grid pattern','Glass options','Screens','Specialty windows']],
  ['doors','Exterior doors',['Front entry door / glass','Front entry finish*door','Side entry door / glass','Patio French door / glass','Patio French door finish*french','Exterior locksets / finish','Screen door style / material','Screen door finish*sdoor','Screen door hardware / closer']]]},
 {k:'int',name:'Interior doors, trim and paint',groups:[
  ['trim','Interior doors and trim',['Interior door style / material','Interior door height','Interior door finish','Pocket door hardware','Barn door hardware','Knobs / levers','Hinges','Baseboard profile / size','Door casing profile / size','Window casing / stools','Crown molding profile / size']],
  ['paint','Paint and stain',['Main wall color / sheen*wall','Ceiling color / sheen*ceil','Trim and door color / sheen*itrim','Bedroom / accent colors','Exterior paint / stain']]]},
 {k:'cab',name:'Cabinetry and countertops',groups:[
  ['cabinet','Cabinetry',['Kitchen perimeter cabinet style / finish*cab','Island cabinet style / finish*island','Kitchen cabinet hardware*pull','Primary bath vanity','Hall bath vanity','Laundry / utility cabinets','Pantry shelving / storage']],
  ['counter','Countertops and backsplash',['Kitchen countertop material / color*ctop','Kitchen countertop edge','Island countertop material / color*itop','Island countertop edge','Primary bath countertop','Hall bath countertop','Laundry countertop (if applicable)','Kitchen backsplash tile*splash','Kitchen backsplash grout*grout']]]},
 {k:'flr',name:'Flooring and tile',groups:[
  ['floor','Flooring by room',['Living / great room','Kitchen / dining*floor','Entry / hallways','Primary bedroom','Bedroom 2','Bedroom / office','Primary bathroom','Hall bathroom','Laundry / utility','Closets / pantry','Floor transitions']],
  ['tile','Tile details',['Primary shower wall tile','Primary shower floor tile','Hall bath tub / shower tile','Tile grout','Tile edge trim','Tile pattern']]]},
 {k:'plb',name:'Plumbing fixtures',groups:[
  ['kplumb','Kitchen and utility',['Kitchen sink','Kitchen faucet*faucet','Disposal / accessories','Laundry sink (if applicable)','Laundry faucet (if applicable)']],
  ['bath','Bathrooms',['Primary vanity sinks','Primary vanity faucets','Primary shower valve / trim','Primary shower head / accessories','Primary tub (if applicable)','Primary tub filler (if applicable)','Primary toilet','Hall bath sink','Hall bath faucet','Hall bath tub / shower trim','Hall bath toilet','Shower glass / hardware','Bath accessories','Mirrors']]]},
 {k:'ele',name:'Electrical and appliances',groups:[
  ['light','Electrical and lighting',['Exterior entry lights','Front porch lighting','Screened patio lighting / fan','Carport lighting','Entry / dining fixtures','Kitchen pendants*pendant','Undercabinet lighting','Living room fixture / fan','Bedroom / office lighting / fans','Bath vanity lighting','Switches / receptacle color']],
  ['appl','Appliances',['Refrigerator*fridge','Range / cooktop*range','Oven','Microwave','Range hood*hood','Dishwasher','Other appliances (if included)']]]},
 {k:'spc',name:'Specialty selections',groups:[
  ['extra','Additional finishes and equipment',['Wood-burning fireplace model','Fireplace surround / hearth','Fireplace mantel','Whole-home generator model','Thermostat / controls','Closet systems','Other selection','Other selection 2']]]}
];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ITEMS = SCHEDULE.flatMap(a => a.groups.flatMap(([g,gname,ls]) => ls.map(l => {
  const [label,part] = l.split('*'); return {id:g+'-'+slug(label),label,part,area:a.k,group:g};
})));
if (typeof module !== 'undefined') module.exports = {SCHEDULE,ITEMS};
