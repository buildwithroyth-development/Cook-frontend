let listener = () => {}
// tone 'bad' shows the message in red: something is short, missing or did not work
export const toast = (message, tone) => listener(message, tone)
export const onToast = f => { listener = f; return () => { listener = () => {} } }

/* The "added to your cart" pop-up listens here. */
let addedListener = () => {}
export const added = info => addedListener(info)
export const onAdded = f => { addedListener = f; return () => { addedListener = () => {} } }
