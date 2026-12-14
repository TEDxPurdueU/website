/**
 * Saves a file from the browser, as if the visitor had clicked a download link.
 *
 * @param {Blob} blob
 * @param {string} name
 */
export function save(blob, name) {
	const link = document.createElement('a');
	link.href = URL.createObjectURL(blob);
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href));
}
