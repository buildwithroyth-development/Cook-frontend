let listener = () => {}
export const toast = message => listener(message)
export const onToast = f => { listener = f; return () => { listener = () => {} } }

/* The "added to your cart" pop-up listens here. */
let addedListener = () => {}
export const added = info => addedListener(info)
export const onAdded = f => { addedListener = f; return () => { addedListener = () => {} } }
