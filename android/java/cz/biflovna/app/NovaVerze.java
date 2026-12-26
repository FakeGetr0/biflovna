package cz.biflovna.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Staženou novou verzi podá systémovému instalátoru, jen ke čtení a jen s jednorázovým povolením. */
public class NovaVerze extends ContentProvider {
    static final Uri URI = Uri.parse("content://cz.biflovna.app.nova/Biflovna.apk");
    static final String TYPE = "application/vnd.android.package-archive";

    static File file(Context c) {
        return new File(c.getCacheDir(), "nova.apk");
    }

    @Override public boolean onCreate() {
        return true;
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!URI.equals(uri) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public String getType(Uri uri) {
        return TYPE;
    }

    @Override public Cursor query(Uri uri, String[] want, String s, String[] a, String o) {
        String[] cols = want != null ? want : new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE };
        MatrixCursor c = new MatrixCursor(cols);
        Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++)
            row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? "Biflovna.apk" : OpenableColumns.SIZE.equals(cols[i]) ? file(getContext()).length() : null;
        c.addRow(row);
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) {
        return null;
    }

    @Override public int delete(Uri u, String s, String[] a) {
        return 0;
    }

    @Override public int update(Uri u, ContentValues v, String s, String[] a) {
        return 0;
    }
}
